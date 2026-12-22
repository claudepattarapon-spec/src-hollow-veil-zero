// Three.js + addons ผ่าน importmap ใน index.html (jsDelivr; ถ้าโหลดไม่ได้ boot.js สลับเป็น unpkg)
import * as T from 'three';
export {T};
export {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
export {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
export {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
export {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
export {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
