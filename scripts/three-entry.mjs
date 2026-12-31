// Bundle as a classic script so opening docs/index.html from disk still works.
export {
  WebGLRenderer, Scene, Group, OrthographicCamera, PerspectiveCamera, HemisphereLight, DirectionalLight,
  Mesh, MeshPhongMaterial, MeshBasicMaterial, ShadowMaterial, CanvasTexture, SRGBColorSpace,
  DoubleSide, PCFSoftShadowMap, Box3, Raycaster, Vector2, Vector3, Shape, Path, Color,
  BoxGeometry, ExtrudeGeometry, LatheGeometry, CylinderGeometry, RingGeometry, PlaneGeometry, TorusGeometry,
  TubeGeometry, CatmullRomCurve3, BufferGeometry, Float32BufferAttribute
} from 'three'
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
