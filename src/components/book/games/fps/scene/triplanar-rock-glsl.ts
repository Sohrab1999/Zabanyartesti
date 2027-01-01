/**
 * triplanar-rock-glsl.ts — بلوک‌های GLSL مجزای شیدر Triplanar + Vertex Displacement
 * (تفکیک‌شده از `triplanar-rock-shader.ts` برای رعایت سقف ۱۵۰–۲۰۰ خط کد — `FPS v14 Phase 1`).
 */

export const TRIPLANAR_VERT_COMMON = `#include <common>
uniform sampler2D uRockHeightMap;
uniform float uTriScale;
uniform float uDispStrength;
varying vec3 vTriWorldPos;
varying vec3 vTriWorldNormal;`;

export const TRIPLANAR_BEGIN_VERTEX = `#include <begin_vertex>
vec4 triDispWp = vec4( transformed, 1.0 );
vec3 triDispN = normalize( objectNormal );
#ifdef USE_BATCHING
  triDispWp = batchingMatrix * triDispWp;
  triDispN = normalize( mat3( batchingMatrix ) * triDispN );
#endif
#ifdef USE_INSTANCING
  triDispWp = instanceMatrix * triDispWp;
  triDispN = normalize( mat3( instanceMatrix ) * triDispN );
#endif
triDispWp = modelMatrix * triDispWp;
vec3 triDispWN = normalize( mat3( modelMatrix ) * triDispN );
if ( uDispStrength > 0.001 ) {
  vec3 dispW = pow( abs( triDispWN ), vec3( 4.0 ) );
  dispW /= max( dot( dispW, vec3( 1.0 ) ), 0.0001 );
  float hSample =
    texture2D( uRockHeightMap, triDispWp.yz * uTriScale ).r * dispW.x +
    texture2D( uRockHeightMap, triDispWp.xz * uTriScale ).r * dispW.y +
    texture2D( uRockHeightMap, triDispWp.xy * uTriScale ).r * dispW.z;
  float edgeMask = smoothstep( -0.55, 0.75, triDispWp.y );
  transformed += normalize( objectNormal ) * ( ( hSample - 0.5 ) * uDispStrength * edgeMask );
}`;

export const TRIPLANAR_WORLDPOS_VERTEX = `#include <worldpos_vertex>
vec4 triFinalWp = vec4( transformed, 1.0 );
vec3 triFinalN = normalize( objectNormal );
#ifdef USE_BATCHING
  triFinalWp = batchingMatrix * triFinalWp;
  triFinalN = normalize( mat3( batchingMatrix ) * triFinalN );
#endif
#ifdef USE_INSTANCING
  triFinalWp = instanceMatrix * triFinalWp;
  triFinalN = normalize( mat3( instanceMatrix ) * triFinalN );
#endif
vTriWorldPos = ( modelMatrix * triFinalWp ).xyz;
vTriWorldNormal = normalize( mat3( modelMatrix ) * triFinalN );`;

export const TRIPLANAR_FRAG_COMMON = `#include <common>
uniform sampler2D uRockNormalMap;
uniform sampler2D uRockDetailMap;
uniform float uTriScale;
uniform float uTriScaleFar;
uniform float uNormalStrength;
uniform float uUseDualScale;
varying vec3 vTriWorldPos;
varying vec3 vTriWorldNormal;

vec3 sampleTriplanarDetail( sampler2D tex, vec3 p, vec3 w, float scale ) {
  vec3 cx = texture2D( tex, p.yz * scale ).rgb;
  vec3 cy = texture2D( tex, p.xz * scale ).rgb;
  vec3 cz = texture2D( tex, p.xy * scale ).rgb;
  return cx * w.x + cy * w.y + cz * w.z;
}`;

export const TRIPLANAR_MAP_FRAGMENT = `#include <map_fragment>
vec3 triW = pow( abs( normalize( vTriWorldNormal ) ), vec3( 4.0 ) );
triW /= max( dot( triW, vec3( 1.0 ) ), 0.0001 );
vec3 rockDetail = sampleTriplanarDetail( uRockDetailMap, vTriWorldPos, triW, uTriScale );
if ( uUseDualScale > 0.5 ) {
  vec3 rockFar = sampleTriplanarDetail( uRockDetailMap, vTriWorldPos, triW, uTriScaleFar );
  rockDetail = mix( rockDetail, rockFar, 0.42 );
}
diffuseColor.rgb *= mix( vec3( 1.0 ), rockDetail * 1.12, 0.72 );`;

export const TRIPLANAR_NORMAL_FRAGMENT = `#include <normal_fragment_maps>
{
  vec3 nW = pow( abs( normalize( vTriWorldNormal ) ), vec3( 4.0 ) );
  nW /= max( dot( nW, vec3( 1.0 ) ), 0.0001 );
  vec3 nx = texture2D( uRockNormalMap, vTriWorldPos.yz * uTriScale ).xyz * 2.0 - 1.0;
  vec3 ny = texture2D( uRockNormalMap, vTriWorldPos.xz * uTriScale ).xyz * 2.0 - 1.0;
  vec3 nz = texture2D( uRockNormalMap, vTriWorldPos.xy * uTriScale ).xyz * 2.0 - 1.0;
  vec3 triPerturb =
    vec3( 0.0, nx.y, nx.x ) * nW.x +
    vec3( ny.x, 0.0, ny.y ) * nW.y +
    vec3( nz.x, nz.y, 0.0 ) * nW.z;
  vec3 blendedWorldN = normalize( vTriWorldNormal + triPerturb * uNormalStrength * 0.55 );
  vec3 blendedViewN = normalize( mat3( viewMatrix ) * blendedWorldN );
  normal = normalize( mix( normal, blendedViewN, clamp( uNormalStrength * 0.65, 0.0, 0.75 ) ) );
}`;
