(()=>{var Xe=(t,e)=>()=>(t&&(e=t(t=0)),e);var vo=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports);var l,La,Pa,ba,Ca,Ia,Ha,Na,Ba,Oa,Ua,Da,Fa,Yn,Va,Ga,ka,Wa,za,ja,Xa,qa,Qa,Ya,Ka,Za,$a,Kn,Zn,Ja,el,tl,$n,nl,rl,Jn,il,ol,sl,N,D,al,ll,ul,cl,dl,hl,pl,fl,ml,gl,er,_l,U,xl,ut,Tl,El,vl,Rl,Ml,Al,yl,Sl,wl,Ll,Pl,bl,Cl,Il,Hl,Nl,Bl,Ol,Ul,Dl,Fl,Vl,Gl,kl,Wl,zl,jl,Xl,ql,Ql,Yl,Kl,Zl,$l,Jl,eu,tu,nu,tr,ru,iu,ou,su,He,au,lu,uu,nr,cu,du,hu,pu,fu,mu,gu,_u,Ne,xu,Tu,ct,Eu,Ro,vu,Ru,Mu,Au,yu,rr,Su,dt,wu,Lu,Pu,bu,Cu,Iu,Hu,Nu,Bu,G,Ou,Uu,Du,Fu,ir,or,Vu,Gu,ku,ht,Wu,zu,sr,ju,Xu,qu,Qu,pt,ft,ar,lr,mt,Yu,Ku,Zu,$u,Ju,ec,tc,nc,rc,ic,oc,sc,ac,lc,uc,qe,cc,q,dc,hc,pc,ur,oe,fc,mc,gt,gc,_c,xc,_t,cr,Q,Tc,Ec,dr,_e,vc,Rc,Mc,Ac,yc,Sc,wc,xe,Lc,B,W,F,Pc,Be,te,bc,Cc,Ic,Hc,Nc,Bc,Y,xt,Oc,Uc,hr,Dc,Fc,Vc,pr,Gc,kc,fr,mr,Wc,zc,jc,Xc,qc,Qc,Yc,Kc,Zc,$c,Jc,Tt,K,ed,td,nd,rd,id,od,sd,ad,ld,ud,gr,cd,dd,hd,pd,fd,_r,md,gd,_d,xr,xd,Tr,Er,Td,Ed,vd,vr,Rd,Md,Ad,S,Et,yd,Sd,wd,ce,Ld,Pd,bd,Cd,Id,Hd,Nd,Bd,Od,Ud,Dd,Fd,Vd,Gd,kd,Wd,zd,jd,Xd,qd,Qd,Yd,Kd,Zd,$d,Jd,eh,th,nh,rh,ih,oh,sh,ah,lh,uh,ch,dh,hh,ph,fh,mh,Qe,gh,_h,xh,Th,Eh,Te,vh,Rh,Mh,Ah,Rr,yh,Sh,wh,Lh,Ph,bh,Ee,Ch,Ye,Ih,Mr,Hh,Nh,Bh,Oh,Ar,Uh,Dh,Fh,Vh,Gh,kh,Wh,zh,jh,Xh,qh,Qh,Yh,Kh,Zh,$h,Jh,yr,ep,vt,Sr,tp,np,rp,Oe,Ke,wr,ip,op,sp,ap,lp,up,cp,dp,hp,ve,Lr,pp,fp,mp,gp,_p,xp,Tp,Z,x,Ep,Rt,vp,Rp,Mp,Ap,yp,Sp,wp,Lp,Pp,bp,Cp,Ip,Hp,Np,Bp,Op,Up,Dp,Fp,Vp,w=Xe(()=>{l=window.THREE,La=l.ACESFilmicToneMapping,Pa=l.AddEquation,ba=l.AddOperation,Ca=l.AdditiveAnimationBlendMode,Ia=l.AdditiveBlending,Ha=l.AgXToneMapping,Na=l.AlphaFormat,Ba=l.AlwaysCompare,Oa=l.AlwaysDepth,Ua=l.AlwaysStencilFunc,Da=l.AmbientLight,Fa=l.AnimationAction,Yn=l.AnimationClip,Va=l.AnimationLoader,Ga=l.AnimationMixer,ka=l.AnimationObjectGroup,Wa=l.AnimationUtils,za=l.ArcCurve,ja=l.ArrayCamera,Xa=l.ArrowHelper,qa=l.AttachedBindMode,Qa=l.Audio,Ya=l.AudioAnalyser,Ka=l.AudioContext,Za=l.AudioListener,$a=l.AudioLoader,Kn=l.AxesHelper,Zn=l.BackSide,Ja=l.BasicDepthPacking,el=l.BasicShadowMap,tl=l.BatchedMesh,$n=l.Bone,nl=l.BooleanKeyframeTrack,rl=l.Box2,Jn=l.Box3,il=l.Box3Helper,ol=l.BoxGeometry,sl=l.BoxHelper,N=l.BufferAttribute,D=l.BufferGeometry,al=l.BufferGeometryLoader,ll=l.ByteType,ul=l.Cache,cl=l.Camera,dl=l.CameraHelper,hl=l.CanvasTexture,pl=l.CapsuleGeometry,fl=l.CatmullRomCurve3,ml=l.CineonToneMapping,gl=l.CircleGeometry,er=l.ClampToEdgeWrapping,_l=l.Clock,U=l.Color,xl=l.ColorKeyframeTrack,ut=l.ColorManagement,Tl=l.CompressedArrayTexture,El=l.CompressedCubeTexture,vl=l.CompressedTexture,Rl=l.CompressedTextureLoader,Ml=l.ConeGeometry,Al=l.ConstantAlphaFactor,yl=l.ConstantColorFactor,Sl=l.CubeCamera,wl=l.CubeReflectionMapping,Ll=l.CubeRefractionMapping,Pl=l.CubeTexture,bl=l.CubeTextureLoader,Cl=l.CubeUVReflectionMapping,Il=l.CubicBezierCurve,Hl=l.CubicBezierCurve3,Nl=l.CubicInterpolant,Bl=l.CullFaceBack,Ol=l.CullFaceFront,Ul=l.CullFaceFrontBack,Dl=l.CullFaceNone,Fl=l.Curve,Vl=l.CurvePath,Gl=l.CustomBlending,kl=l.CustomToneMapping,Wl=l.CylinderGeometry,zl=l.Cylindrical,jl=l.Data3DTexture,Xl=l.DataArrayTexture,ql=l.DataTexture,Ql=l.DataTextureLoader,Yl=l.DataUtils,Kl=l.DecrementStencilOp,Zl=l.DecrementWrapStencilOp,$l=l.DefaultLoadingManager,Jl=l.DepthFormat,eu=l.DepthStencilFormat,tu=l.DepthTexture,nu=l.DetachedBindMode,tr=l.DirectionalLight,ru=l.DirectionalLightHelper,iu=l.DiscreteInterpolant,ou=l.DisplayP3ColorSpace,su=l.DodecahedronGeometry,He=l.DoubleSide,au=l.DstAlphaFactor,lu=l.DstColorFactor,uu=l.DynamicCopyUsage,nr=l.DynamicDrawUsage,cu=l.DynamicReadUsage,du=l.EdgesGeometry,hu=l.EllipseCurve,pu=l.EqualCompare,fu=l.EqualDepth,mu=l.EqualStencilFunc,gu=l.EquirectangularReflectionMapping,_u=l.EquirectangularRefractionMapping,Ne=l.Euler,xu=l.EventDispatcher,Tu=l.ExtrudeGeometry,ct=l.FileLoader,Eu=l.Float16BufferAttribute,Ro=l.Float32BufferAttribute,vu=l.Float64BufferAttribute,Ru=l.FloatType,Mu=l.Fog,Au=l.FogExp2,yu=l.FramebufferTexture,rr=l.FrontSide,Su=l.Frustum,dt=l.GLBufferAttribute,wu=l.GLSL1,Lu=l.GLSL3,Pu=l.GreaterCompare,bu=l.GreaterDepth,Cu=l.GreaterEqualCompare,Iu=l.GreaterEqualDepth,Hu=l.GreaterEqualStencilFunc,Nu=l.GreaterStencilFunc,Bu=l.GridHelper,G=l.Group,Ou=l.HalfFloatType,Uu=l.HemisphereLight,Du=l.HemisphereLightHelper,Fu=l.IcosahedronGeometry,ir=l.ImageBitmapLoader,or=l.ImageLoader,Vu=l.ImageUtils,Gu=l.IncrementStencilOp,ku=l.IncrementWrapStencilOp,ht=l.InstancedBufferAttribute,Wu=l.InstancedBufferGeometry,zu=l.InstancedInterleavedBuffer,sr=l.InstancedMesh,ju=l.Int16BufferAttribute,Xu=l.Int32BufferAttribute,qu=l.Int8BufferAttribute,Qu=l.IntType,pt=l.InterleavedBuffer,ft=l.InterleavedBufferAttribute,ar=l.Interpolant,lr=l.InterpolateDiscrete,mt=l.InterpolateLinear,Yu=l.InterpolateSmooth,Ku=l.InvertStencilOp,Zu=l.KeepStencilOp,$u=l.KeyframeTrack,Ju=l.LOD,ec=l.LatheGeometry,tc=l.Layers,nc=l.LessCompare,rc=l.LessDepth,ic=l.LessEqualCompare,oc=l.LessEqualDepth,sc=l.LessEqualStencilFunc,ac=l.LessStencilFunc,lc=l.Light,uc=l.LightProbe,qe=l.Line,cc=l.Line3,q=l.LineBasicMaterial,dc=l.LineCurve,hc=l.LineCurve3,pc=l.LineDashedMaterial,ur=l.LineLoop,oe=l.LineSegments,fc=l.LinearDisplayP3ColorSpace,mc=l.LinearEncoding,gt=l.LinearFilter,gc=l.LinearInterpolant,_c=l.LinearMipMapLinearFilter,xc=l.LinearMipMapNearestFilter,_t=l.LinearMipmapLinearFilter,cr=l.LinearMipmapNearestFilter,Q=l.LinearSRGBColorSpace,Tc=l.LinearToneMapping,Ec=l.LinearTransfer,dr=l.Loader,_e=l.LoaderUtils,vc=l.LoadingManager,Rc=l.LoopOnce,Mc=l.LoopPingPong,Ac=l.LoopRepeat,yc=l.LuminanceAlphaFormat,Sc=l.LuminanceFormat,wc=l.MOUSE,xe=l.Material,Lc=l.MaterialLoader,B=l.MathUtils,W=l.Matrix3,F=l.Matrix4,Pc=l.MaxEquation,Be=l.Mesh,te=l.MeshBasicMaterial,bc=l.MeshDepthMaterial,Cc=l.MeshDistanceMaterial,Ic=l.MeshLambertMaterial,Hc=l.MeshMatcapMaterial,Nc=l.MeshNormalMaterial,Bc=l.MeshPhongMaterial,Y=l.MeshPhysicalMaterial,xt=l.MeshStandardMaterial,Oc=l.MeshToonMaterial,Uc=l.MinEquation,hr=l.MirroredRepeatWrapping,Dc=l.MixOperation,Fc=l.MultiplyBlending,Vc=l.MultiplyOperation,pr=l.NearestFilter,Gc=l.NearestMipMapLinearFilter,kc=l.NearestMipMapNearestFilter,fr=l.NearestMipmapLinearFilter,mr=l.NearestMipmapNearestFilter,Wc=l.NeverCompare,zc=l.NeverDepth,jc=l.NeverStencilFunc,Xc=l.NoBlending,qc=l.NoColorSpace,Qc=l.NoToneMapping,Yc=l.NormalAnimationBlendMode,Kc=l.NormalBlending,Zc=l.NotEqualCompare,$c=l.NotEqualDepth,Jc=l.NotEqualStencilFunc,Tt=l.NumberKeyframeTrack,K=l.Object3D,ed=l.ObjectLoader,td=l.ObjectSpaceNormalMap,nd=l.OctahedronGeometry,rd=l.OneFactor,id=l.OneMinusConstantAlphaFactor,od=l.OneMinusConstantColorFactor,sd=l.OneMinusDstAlphaFactor,ad=l.OneMinusDstColorFactor,ld=l.OneMinusSrcAlphaFactor,ud=l.OneMinusSrcColorFactor,gr=l.OrthographicCamera,cd=l.P3Primaries,dd=l.PCFShadowMap,hd=l.PCFSoftShadowMap,pd=l.PMREMGenerator,fd=l.Path,_r=l.PerspectiveCamera,md=l.Plane,gd=l.PlaneGeometry,_d=l.PlaneHelper,xr=l.PointLight,xd=l.PointLightHelper,Tr=l.Points,Er=l.PointsMaterial,Td=l.PolarGridHelper,Ed=l.PolyhedronGeometry,vd=l.PositionalAudio,vr=l.PropertyBinding,Rd=l.PropertyMixer,Md=l.QuadraticBezierCurve,Ad=l.QuadraticBezierCurve3,S=l.Quaternion,Et=l.QuaternionKeyframeTrack,yd=l.QuaternionLinearInterpolant,Sd=l.RED_GREEN_RGTC2_Format,wd=l.RED_RGTC1_Format,ce=l.REVISION,Ld=l.RGBADepthPacking,Pd=l.RGBAFormat,bd=l.RGBAIntegerFormat,Cd=l.RGBA_ASTC_10x10_Format,Id=l.RGBA_ASTC_10x5_Format,Hd=l.RGBA_ASTC_10x6_Format,Nd=l.RGBA_ASTC_10x8_Format,Bd=l.RGBA_ASTC_12x10_Format,Od=l.RGBA_ASTC_12x12_Format,Ud=l.RGBA_ASTC_4x4_Format,Dd=l.RGBA_ASTC_5x4_Format,Fd=l.RGBA_ASTC_5x5_Format,Vd=l.RGBA_ASTC_6x5_Format,Gd=l.RGBA_ASTC_6x6_Format,kd=l.RGBA_ASTC_8x5_Format,Wd=l.RGBA_ASTC_8x6_Format,zd=l.RGBA_ASTC_8x8_Format,jd=l.RGBA_BPTC_Format,Xd=l.RGBA_ETC2_EAC_Format,qd=l.RGBA_PVRTC_2BPPV1_Format,Qd=l.RGBA_PVRTC_4BPPV1_Format,Yd=l.RGBA_S3TC_DXT1_Format,Kd=l.RGBA_S3TC_DXT3_Format,Zd=l.RGBA_S3TC_DXT5_Format,$d=l.RGB_BPTC_SIGNED_Format,Jd=l.RGB_BPTC_UNSIGNED_Format,eh=l.RGB_ETC1_Format,th=l.RGB_ETC2_Format,nh=l.RGB_PVRTC_2BPPV1_Format,rh=l.RGB_PVRTC_4BPPV1_Format,ih=l.RGB_S3TC_DXT1_Format,oh=l.RGFormat,sh=l.RGIntegerFormat,ah=l.RawShaderMaterial,lh=l.Ray,uh=l.Raycaster,ch=l.Rec709Primaries,dh=l.RectAreaLight,hh=l.RedFormat,ph=l.RedIntegerFormat,fh=l.ReinhardToneMapping,mh=l.RenderTarget,Qe=l.RepeatWrapping,gh=l.ReplaceStencilOp,_h=l.ReverseSubtractEquation,xh=l.RingGeometry,Th=l.SIGNED_RED_GREEN_RGTC2_Format,Eh=l.SIGNED_RED_RGTC1_Format,Te=l.SRGBColorSpace,vh=l.SRGBTransfer,Rh=l.Scene,Mh=l.ShaderChunk,Ah=l.ShaderLib,Rr=l.ShaderMaterial,yh=l.ShadowMaterial,Sh=l.Shape,wh=l.ShapeGeometry,Lh=l.ShapePath,Ph=l.ShapeUtils,bh=l.ShortType,Ee=l.Skeleton,Ch=l.SkeletonHelper,Ye=l.SkinnedMesh,Ih=l.Source,Mr=l.Sphere,Hh=l.SphereGeometry,Nh=l.Spherical,Bh=l.SphericalHarmonics3,Oh=l.SplineCurve,Ar=l.SpotLight,Uh=l.SpotLightHelper,Dh=l.Sprite,Fh=l.SpriteMaterial,Vh=l.SrcAlphaFactor,Gh=l.SrcAlphaSaturateFactor,kh=l.SrcColorFactor,Wh=l.StaticCopyUsage,zh=l.StaticDrawUsage,jh=l.StaticReadUsage,Xh=l.StereoCamera,qh=l.StreamCopyUsage,Qh=l.StreamDrawUsage,Yh=l.StreamReadUsage,Kh=l.StringKeyframeTrack,Zh=l.SubtractEquation,$h=l.SubtractiveBlending,Jh=l.TOUCH,yr=l.TangentSpaceNormalMap,ep=l.TetrahedronGeometry,vt=l.Texture,Sr=l.TextureLoader,tp=l.TorusGeometry,np=l.TorusKnotGeometry,rp=l.Triangle,Oe=l.TriangleFanDrawMode,Ke=l.TriangleStripDrawMode,wr=l.TrianglesDrawMode,ip=l.TubeGeometry,op=l.TwoPassDoubleSide,sp=l.UVMapping,ap=l.Uint16BufferAttribute,lp=l.Uint32BufferAttribute,up=l.Uint8BufferAttribute,cp=l.Uint8ClampedBufferAttribute,dp=l.Uniform,hp=l.UniformsGroup,ve=l.UniformsLib,Lr=l.UniformsUtils,pp=l.UnsignedByteType,fp=l.UnsignedInt248Type,mp=l.UnsignedIntType,gp=l.UnsignedShort4444Type,_p=l.UnsignedShort5551Type,xp=l.UnsignedShortType,Tp=l.VSMShadowMap,Z=l.Vector2,x=l.Vector3,Ep=l.Vector4,Rt=l.VectorKeyframeTrack,vp=l.VideoTexture,Rp=l.WebGL1Renderer,Mp=l.WebGL3DRenderTarget,Ap=l.WebGLArrayRenderTarget,yp=l.WebGLCoordinateSystem,Sp=l.WebGLCubeRenderTarget,wp=l.WebGLMultipleRenderTargets,Lp=l.WebGLRenderTarget,Pp=l.WebGLRenderer,bp=l.WebGLUtils,Cp=l.WebGPUCoordinateSystem,Ip=l.WireframeGeometry,Hp=l.WrapAroundEnding,Np=l.ZeroCurvatureEnding,Bp=l.ZeroFactor,Op=l.ZeroSlopeEnding,Up=l.ZeroStencilOp,Dp=l._SRGBAFormat,Fp=l.createCanvasElement,Vp=l.sRGBEncoding});function Mt(t,e){if(e===wr)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),t;if(e===Oe||e===Ke){let n=t.getIndex();if(n===null){let s=[],u=t.getAttribute("position");if(u!==void 0){for(let a=0;a<u.count;a++)s.push(a);t.setIndex(s),n=t.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),t}let i=n.count-2,r=[];if(e===Oe)for(let s=1;s<=i;s++)r.push(n.getX(0)),r.push(n.getX(s)),r.push(n.getX(s+1));else for(let s=0;s<i;s++)s%2===0?(r.push(n.getX(s)),r.push(n.getX(s+1)),r.push(n.getX(s+2))):(r.push(n.getX(s+2)),r.push(n.getX(s+1)),r.push(n.getX(s)));r.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let o=t.clone();return o.setIndex(r),o.clearGroups(),o}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),t}var Pr=Xe(()=>{w()});function Mo(){let t={};return{get:function(e){return t[e]},add:function(e,n){t[e]=n},remove:function(e){delete t[e]},removeAll:function(){t={}}}}function So(t){return t.DefaultMaterial===void 0&&(t.DefaultMaterial=new xt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:rr})),t.DefaultMaterial}function de(t,e,n){for(let i in n.extensions)t[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=n.extensions[i])}function ae(t,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(t.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function wo(t,e,n){let i=!1,r=!1,o=!1;for(let c=0,h=e.length;c<h;c++){let d=e[c];if(d.POSITION!==void 0&&(i=!0),d.NORMAL!==void 0&&(r=!0),d.COLOR_0!==void 0&&(o=!0),i&&r&&o)break}if(!i&&!r&&!o)return Promise.resolve(t);let s=[],u=[],a=[];for(let c=0,h=e.length;c<h;c++){let d=e[c];if(i){let p=d.POSITION!==void 0?n.getDependency("accessor",d.POSITION):t.attributes.position;s.push(p)}if(r){let p=d.NORMAL!==void 0?n.getDependency("accessor",d.NORMAL):t.attributes.normal;u.push(p)}if(o){let p=d.COLOR_0!==void 0?n.getDependency("accessor",d.COLOR_0):t.attributes.color;a.push(p)}}return Promise.all([Promise.all(s),Promise.all(u),Promise.all(a)]).then(function(c){let h=c[0],d=c[1],p=c[2];return i&&(t.morphAttributes.position=h),r&&(t.morphAttributes.normal=d),o&&(t.morphAttributes.color=p),t.morphTargetsRelative=!0,t})}function Lo(t,e){if(t.updateMorphTargets(),e.weights!==void 0)for(let n=0,i=e.weights.length;n<i;n++)t.morphTargetInfluences[n]=e.weights[n];if(e.extras&&Array.isArray(e.extras.targetNames)){let n=e.extras.targetNames;if(t.morphTargetInfluences.length===n.length){t.morphTargetDictionary={};for(let i=0,r=n.length;i<r;i++)t.morphTargetDictionary[n[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Po(t){let e,n=t.extensions&&t.extensions[P.KHR_DRACO_MESH_COMPRESSION];if(n?e="draco:"+n.bufferView+":"+n.indices+":"+St(n.attributes):e=t.indices+":"+St(t.attributes)+":"+t.mode,t.targets!==void 0)for(let i=0,r=t.targets.length;i<r;i++)e+=":"+St(t.targets[i]);return e}function St(t){let e="",n=Object.keys(t).sort();for(let i=0,r=n.length;i<r;i++)e+=n[i]+":"+t[n[i]]+";";return e}function Kt(t){switch(t){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function bo(t){return t.search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?"image/jpeg":t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}function Io(t,e,n){let i=e.attributes,r=new Jn;if(i.POSITION!==void 0){let u=n.json.accessors[i.POSITION],a=u.min,c=u.max;if(a!==void 0&&c!==void 0){if(r.set(new x(a[0],a[1],a[2]),new x(c[0],c[1],c[2])),u.normalized){let h=Kt(Re[u.componentType]);r.min.multiplyScalar(h),r.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let o=e.targets;if(o!==void 0){let u=new x,a=new x;for(let c=0,h=o.length;c<h;c++){let d=o[c];if(d.POSITION!==void 0){let p=n.json.accessors[d.POSITION],f=p.min,g=p.max;if(f!==void 0&&g!==void 0){if(a.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),a.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),a.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),p.normalized){let m=Kt(Re[p.componentType]);a.multiplyScalar(m)}u.max(a)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(u)}t.boundingBox=r;let s=new Mr;r.getCenter(s.center),s.radius=r.min.distanceTo(r.max)/2,t.boundingSphere=s}function Hr(t,e,n){let i=e.attributes,r=[];function o(s,u){return n.getDependency("accessor",s).then(function(a){t.setAttribute(u,a)})}for(let s in i){let u=Yt[s]||s.toLowerCase();u in t.attributes||r.push(o(i[s],u))}if(e.indices!==void 0&&!t.index){let s=n.getDependency("accessor",e.indices).then(function(u){t.setIndex(u)});r.push(s)}return ut.workingColorSpace!==Q&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ut.workingColorSpace}" not supported.`),ae(t,e),Io(t,e,n),Promise.all(r).then(function(){return e.targets!==void 0?wo(t,e.targets,n):t})}var Ze,P,wt,Lt,Pt,bt,Ct,It,Ht,Nt,Bt,Ot,Ut,Dt,Ft,Vt,Gt,kt,Wt,Nr,Ue,br,zt,jt,Xt,qt,$e,Ao,Qt,z,Re,Cr,Ir,At,Yt,se,yo,yt,Co,Zt,Br=Xe(()=>{w();Pr();Ze=class extends dr{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(n){return new bt(n)}),this.register(function(n){return new Ft(n)}),this.register(function(n){return new Vt(n)}),this.register(function(n){return new Gt(n)}),this.register(function(n){return new It(n)}),this.register(function(n){return new Ht(n)}),this.register(function(n){return new Nt(n)}),this.register(function(n){return new Bt(n)}),this.register(function(n){return new Pt(n)}),this.register(function(n){return new Ot(n)}),this.register(function(n){return new Ct(n)}),this.register(function(n){return new Dt(n)}),this.register(function(n){return new Ut(n)}),this.register(function(n){return new wt(n)}),this.register(function(n){return new kt(n)}),this.register(function(n){return new Wt(n)})}load(e,n,i,r){let o=this,s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){let c=_e.extractUrlBase(e);s=_e.resolveURL(c,this.path)}else s=_e.extractUrlBase(e);this.manager.itemStart(e);let u=function(c){r?r(c):console.error(c),o.manager.itemError(e),o.manager.itemEnd(e)},a=new ct(this.manager);a.setPath(this.path),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(c){try{o.parse(c,s,function(h){n(h),o.manager.itemEnd(e)},u)}catch(h){u(h)}},i,u)}setDRACOLoader(e){return this.dracoLoader=e,this}setDDSLoader(){throw new Error('THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".')}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,n,i,r){let o,s={},u={},a=new TextDecoder;if(typeof e=="string")o=JSON.parse(e);else if(e instanceof ArrayBuffer)if(a.decode(new Uint8Array(e,0,4))===Nr){try{s[P.KHR_BINARY_GLTF]=new zt(e)}catch(d){r&&r(d);return}o=JSON.parse(s[P.KHR_BINARY_GLTF].content)}else o=JSON.parse(a.decode(e));else o=e;if(o.asset===void 0||o.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Zt(o,{path:n||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](c);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),u[d.name]=d,s[d.name]=!0}if(o.extensionsUsed)for(let h=0;h<o.extensionsUsed.length;++h){let d=o.extensionsUsed[h],p=o.extensionsRequired||[];switch(d){case P.KHR_MATERIALS_UNLIT:s[d]=new Lt;break;case P.KHR_DRACO_MESH_COMPRESSION:s[d]=new jt(o,this.dracoLoader);break;case P.KHR_TEXTURE_TRANSFORM:s[d]=new Xt;break;case P.KHR_MESH_QUANTIZATION:s[d]=new qt;break;default:p.indexOf(d)>=0&&u[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}c.setExtensions(s),c.setPlugins(u),c.parse(i,r)}parseAsync(e,n){let i=this;return new Promise(function(r,o){i.parse(e,n,r,o)})}};P={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},wt=class{constructor(e){this.parser=e,this.name=P.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,n=this.parser.json.nodes||[];for(let i=0,r=n.length;i<r;i++){let o=n[i];o.extensions&&o.extensions[this.name]&&o.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,o.extensions[this.name].light)}}_loadLight(e){let n=this.parser,i="light:"+e,r=n.cache.get(i);if(r)return r;let o=n.json,a=((o.extensions&&o.extensions[this.name]||{}).lights||[])[e],c,h=new U(16777215);a.color!==void 0&&h.setRGB(a.color[0],a.color[1],a.color[2],Q);let d=a.range!==void 0?a.range:0;switch(a.type){case"directional":c=new tr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new xr(h),c.distance=d;break;case"spot":c=new Ar(h),c.distance=d,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle!==void 0?a.spot.innerConeAngle:0,a.spot.outerConeAngle=a.spot.outerConeAngle!==void 0?a.spot.outerConeAngle:Math.PI/4,c.angle=a.spot.outerConeAngle,c.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+a.type)}return c.position.set(0,0,0),c.decay=2,ae(c,a),a.intensity!==void 0&&(c.intensity=a.intensity),c.name=n.createUniqueName(a.name||"light_"+e),r=Promise.resolve(c),n.cache.add(i,r),r}getDependency(e,n){if(e==="light")return this._loadLight(n)}createNodeAttachment(e){let n=this,i=this.parser,o=i.json.nodes[e],u=(o.extensions&&o.extensions[this.name]||{}).light;return u===void 0?null:this._loadLight(u).then(function(a){return i._getNodeRef(n.cache,u,a)})}},Lt=class{constructor(){this.name=P.KHR_MATERIALS_UNLIT}getMaterialType(){return te}extendParams(e,n,i){let r=[];e.color=new U(1,1,1),e.opacity=1;let o=n.pbrMetallicRoughness;if(o){if(Array.isArray(o.baseColorFactor)){let s=o.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Q),e.opacity=s[3]}o.baseColorTexture!==void 0&&r.push(i.assignTexture(e,"map",o.baseColorTexture,Te))}return Promise.all(r)}},Pt=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,n){let r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=r.extensions[this.name].emissiveStrength;return o!==void 0&&(n.emissiveIntensity=o),Promise.resolve()}},bt=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];if(s.clearcoatFactor!==void 0&&(n.clearcoat=s.clearcoatFactor),s.clearcoatTexture!==void 0&&o.push(i.assignTexture(n,"clearcoatMap",s.clearcoatTexture)),s.clearcoatRoughnessFactor!==void 0&&(n.clearcoatRoughness=s.clearcoatRoughnessFactor),s.clearcoatRoughnessTexture!==void 0&&o.push(i.assignTexture(n,"clearcoatRoughnessMap",s.clearcoatRoughnessTexture)),s.clearcoatNormalTexture!==void 0&&(o.push(i.assignTexture(n,"clearcoatNormalMap",s.clearcoatNormalTexture)),s.clearcoatNormalTexture.scale!==void 0)){let u=s.clearcoatNormalTexture.scale;n.clearcoatNormalScale=new Z(u,u)}return Promise.all(o)}},Ct=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];return s.iridescenceFactor!==void 0&&(n.iridescence=s.iridescenceFactor),s.iridescenceTexture!==void 0&&o.push(i.assignTexture(n,"iridescenceMap",s.iridescenceTexture)),s.iridescenceIor!==void 0&&(n.iridescenceIOR=s.iridescenceIor),n.iridescenceThicknessRange===void 0&&(n.iridescenceThicknessRange=[100,400]),s.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessRange[0]=s.iridescenceThicknessMinimum),s.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessRange[1]=s.iridescenceThicknessMaximum),s.iridescenceThicknessTexture!==void 0&&o.push(i.assignTexture(n,"iridescenceThicknessMap",s.iridescenceThicknessTexture)),Promise.all(o)}},It=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_SHEEN}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[];n.sheenColor=new U(0,0,0),n.sheenRoughness=0,n.sheen=1;let s=r.extensions[this.name];if(s.sheenColorFactor!==void 0){let u=s.sheenColorFactor;n.sheenColor.setRGB(u[0],u[1],u[2],Q)}return s.sheenRoughnessFactor!==void 0&&(n.sheenRoughness=s.sheenRoughnessFactor),s.sheenColorTexture!==void 0&&o.push(i.assignTexture(n,"sheenColorMap",s.sheenColorTexture,Te)),s.sheenRoughnessTexture!==void 0&&o.push(i.assignTexture(n,"sheenRoughnessMap",s.sheenRoughnessTexture)),Promise.all(o)}},Ht=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];return s.transmissionFactor!==void 0&&(n.transmission=s.transmissionFactor),s.transmissionTexture!==void 0&&o.push(i.assignTexture(n,"transmissionMap",s.transmissionTexture)),Promise.all(o)}},Nt=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_VOLUME}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];n.thickness=s.thicknessFactor!==void 0?s.thicknessFactor:0,s.thicknessTexture!==void 0&&o.push(i.assignTexture(n,"thicknessMap",s.thicknessTexture)),n.attenuationDistance=s.attenuationDistance||1/0;let u=s.attenuationColor||[1,1,1];return n.attenuationColor=new U().setRGB(u[0],u[1],u[2],Q),Promise.all(o)}},Bt=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_IOR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=r.extensions[this.name];return n.ior=o.ior!==void 0?o.ior:1.5,Promise.resolve()}},Ot=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_SPECULAR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];n.specularIntensity=s.specularFactor!==void 0?s.specularFactor:1,s.specularTexture!==void 0&&o.push(i.assignTexture(n,"specularIntensityMap",s.specularTexture));let u=s.specularColorFactor||[1,1,1];return n.specularColor=new U().setRGB(u[0],u[1],u[2],Q),s.specularColorTexture!==void 0&&o.push(i.assignTexture(n,"specularColorMap",s.specularColorTexture,Te)),Promise.all(o)}},Ut=class{constructor(e){this.parser=e,this.name=P.EXT_MATERIALS_BUMP}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];return n.bumpScale=s.bumpFactor!==void 0?s.bumpFactor:1,s.bumpTexture!==void 0&&o.push(i.assignTexture(n,"bumpMap",s.bumpTexture)),Promise.all(o)}},Dt=class{constructor(e){this.parser=e,this.name=P.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Y}extendMaterialParams(e,n){let i=this.parser,r=i.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();let o=[],s=r.extensions[this.name];return s.anisotropyStrength!==void 0&&(n.anisotropy=s.anisotropyStrength),s.anisotropyRotation!==void 0&&(n.anisotropyRotation=s.anisotropyRotation),s.anisotropyTexture!==void 0&&o.push(i.assignTexture(n,"anisotropyMap",s.anisotropyTexture)),Promise.all(o)}},Ft=class{constructor(e){this.parser=e,this.name=P.KHR_TEXTURE_BASISU}loadTexture(e){let n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let o=r.extensions[this.name],s=n.options.ktx2Loader;if(!s){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return n.loadTextureImage(e,o.source,s)}},Vt=class{constructor(e){this.parser=e,this.name=P.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let n=this.name,i=this.parser,r=i.json,o=r.textures[e];if(!o.extensions||!o.extensions[n])return null;let s=o.extensions[n],u=r.images[s.source],a=i.textureLoader;if(u.uri){let c=i.options.manager.getHandler(u.uri);c!==null&&(a=c)}return this.detectSupport().then(function(c){if(c)return i.loadTextureImage(e,s.source,a);if(r.extensionsRequired&&r.extensionsRequired.indexOf(n)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return i.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let n=new Image;n.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",n.onload=n.onerror=function(){e(n.height===1)}})),this.isSupported}},Gt=class{constructor(e){this.parser=e,this.name=P.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let n=this.name,i=this.parser,r=i.json,o=r.textures[e];if(!o.extensions||!o.extensions[n])return null;let s=o.extensions[n],u=r.images[s.source],a=i.textureLoader;if(u.uri){let c=i.options.manager.getHandler(u.uri);c!==null&&(a=c)}return this.detectSupport().then(function(c){if(c)return i.loadTextureImage(e,s.source,a);if(r.extensionsRequired&&r.extensionsRequired.indexOf(n)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return i.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let n=new Image;n.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",n.onload=n.onerror=function(){e(n.height===1)}})),this.isSupported}},kt=class{constructor(e){this.name=P.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let n=this.parser.json,i=n.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let r=i.extensions[this.name],o=this.parser.getDependency("buffer",r.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return o.then(function(u){let a=r.byteOffset||0,c=r.byteLength||0,h=r.count,d=r.byteStride,p=new Uint8Array(u,a,c);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(h,d,p,r.mode,r.filter).then(function(f){return f.buffer}):s.ready.then(function(){let f=new ArrayBuffer(h*d);return s.decodeGltfBuffer(new Uint8Array(f),h,d,p,r.mode,r.filter),f})})}else return null}},Wt=class{constructor(e){this.name=P.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let n=this.parser.json,i=n.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let r=n.meshes[i.mesh];for(let c of r.primitives)if(c.mode!==z.TRIANGLES&&c.mode!==z.TRIANGLE_STRIP&&c.mode!==z.TRIANGLE_FAN&&c.mode!==void 0)return null;let s=i.extensions[this.name].attributes,u=[],a={};for(let c in s)u.push(this.parser.getDependency("accessor",s[c]).then(h=>(a[c]=h,a[c])));return u.length<1?null:(u.push(this.parser.createNodeMesh(e)),Promise.all(u).then(c=>{let h=c.pop(),d=h.isGroup?h.children:[h],p=c[0].count,f=[];for(let g of d){let m=new F,_=new x,T=new S,v=new x(1,1,1),R=new sr(g.geometry,g.material,p);for(let E=0;E<p;E++)a.TRANSLATION&&_.fromBufferAttribute(a.TRANSLATION,E),a.ROTATION&&T.fromBufferAttribute(a.ROTATION,E),a.SCALE&&v.fromBufferAttribute(a.SCALE,E),R.setMatrixAt(E,m.compose(_,T,v));for(let E in a)if(E==="_COLOR_0"){let M=a[E];R.instanceColor=new ht(M.array,M.itemSize,M.normalized)}else E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"&&g.geometry.setAttribute(E,a[E]);K.prototype.copy.call(R,g),this.parser.assignFinalMaterial(R),f.push(R)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Nr="glTF",Ue=12,br={JSON:1313821514,BIN:5130562},zt=class{constructor(e){this.name=P.KHR_BINARY_GLTF,this.content=null,this.body=null;let n=new DataView(e,0,Ue),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:n.getUint32(4,!0),length:n.getUint32(8,!0)},this.header.magic!==Nr)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let r=this.header.length-Ue,o=new DataView(e,Ue),s=0;for(;s<r;){let u=o.getUint32(s,!0);s+=4;let a=o.getUint32(s,!0);if(s+=4,a===br.JSON){let c=new Uint8Array(e,Ue+s,u);this.content=i.decode(c)}else if(a===br.BIN){let c=Ue+s;this.body=e.slice(c,c+u)}s+=u}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},jt=class{constructor(e,n){if(!n)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=P.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=n,this.dracoLoader.preload()}decodePrimitive(e,n){let i=this.json,r=this.dracoLoader,o=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,u={},a={},c={};for(let h in s){let d=Yt[h]||h.toLowerCase();u[d]=s[h]}for(let h in e.attributes){let d=Yt[h]||h.toLowerCase();if(s[h]!==void 0){let p=i.accessors[e.attributes[h]],f=Re[p.componentType];c[d]=f.name,a[d]=p.normalized===!0}}return n.getDependency("bufferView",o).then(function(h){return new Promise(function(d,p){r.decodeDracoFile(h,function(f){for(let g in f.attributes){let m=f.attributes[g],_=a[g];_!==void 0&&(m.normalized=_)}d(f)},u,c,Q,p)})})}},Xt=class{constructor(){this.name=P.KHR_TEXTURE_TRANSFORM}extendTexture(e,n){return(n.texCoord===void 0||n.texCoord===e.channel)&&n.offset===void 0&&n.rotation===void 0&&n.scale===void 0||(e=e.clone(),n.texCoord!==void 0&&(e.channel=n.texCoord),n.offset!==void 0&&e.offset.fromArray(n.offset),n.rotation!==void 0&&(e.rotation=n.rotation),n.scale!==void 0&&e.repeat.fromArray(n.scale),e.needsUpdate=!0),e}},qt=class{constructor(){this.name=P.KHR_MESH_QUANTIZATION}},$e=class extends ar{constructor(e,n,i,r){super(e,n,i,r)}copySampleValue_(e){let n=this.resultBuffer,i=this.sampleValues,r=this.valueSize,o=e*r*3+r;for(let s=0;s!==r;s++)n[s]=i[o+s];return n}interpolate_(e,n,i,r){let o=this.resultBuffer,s=this.sampleValues,u=this.valueSize,a=u*2,c=u*3,h=r-n,d=(i-n)/h,p=d*d,f=p*d,g=e*c,m=g-c,_=-2*f+3*p,T=f-p,v=1-_,R=T-p+d;for(let E=0;E!==u;E++){let M=s[m+E+u],A=s[m+E+a]*h,y=s[g+E+u],C=s[g+E]*h;o[E]=v*M+R*A+_*y+T*C}return o}},Ao=new S,Qt=class extends $e{interpolate_(e,n,i,r){let o=super.interpolate_(e,n,i,r);return Ao.fromArray(o).normalize().toArray(o),o}},z={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Re={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Cr={9728:pr,9729:gt,9984:mr,9985:cr,9986:fr,9987:_t},Ir={33071:er,33648:hr,10497:Qe},At={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Yt={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},se={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},yo={CUBICSPLINE:void 0,LINEAR:mt,STEP:lr},yt={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};Co=new F,Zt=class{constructor(e={},n={}){this.json=e,this.extensions={},this.plugins={},this.options=n,this.cache=new Mo,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,r=!1,o=-1;typeof navigator<"u"&&(i=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)===!0,r=navigator.userAgent.indexOf("Firefox")>-1,o=r?navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1]:-1),typeof createImageBitmap>"u"||i||r&&o<98?this.textureLoader=new Sr(this.options.manager):this.textureLoader=new ir(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ct(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,n){let i=this,r=this.json,o=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(s){let u={scene:s[0][r.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:r.asset,parser:i,userData:{}};return de(o,u,r),ae(u,r),Promise.all(i._invokeAll(function(a){return a.afterRoot&&a.afterRoot(u)})).then(function(){e(u)})}).catch(n)}_markDefs(){let e=this.json.nodes||[],n=this.json.skins||[],i=this.json.meshes||[];for(let r=0,o=n.length;r<o;r++){let s=n[r].joints;for(let u=0,a=s.length;u<a;u++)e[s[u]].isBone=!0}for(let r=0,o=e.length;r<o;r++){let s=e[r];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(i[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,n){n!==void 0&&(e.refs[n]===void 0&&(e.refs[n]=e.uses[n]=0),e.refs[n]++)}_getNodeRef(e,n,i){if(e.refs[n]<=1)return i;let r=i.clone(),o=(s,u)=>{let a=this.associations.get(s);a!=null&&this.associations.set(u,a);for(let[c,h]of s.children.entries())o(h,u.children[c])};return o(i,r),r.name+="_instance_"+e.uses[n]++,r}_invokeOne(e){let n=Object.values(this.plugins);n.push(this);for(let i=0;i<n.length;i++){let r=e(n[i]);if(r)return r}return null}_invokeAll(e){let n=Object.values(this.plugins);n.unshift(this);let i=[];for(let r=0;r<n.length;r++){let o=e(n[r]);o&&i.push(o)}return i}getDependency(e,n){let i=e+":"+n,r=this.cache.get(i);if(!r){switch(e){case"scene":r=this.loadScene(n);break;case"node":r=this._invokeOne(function(o){return o.loadNode&&o.loadNode(n)});break;case"mesh":r=this._invokeOne(function(o){return o.loadMesh&&o.loadMesh(n)});break;case"accessor":r=this.loadAccessor(n);break;case"bufferView":r=this._invokeOne(function(o){return o.loadBufferView&&o.loadBufferView(n)});break;case"buffer":r=this.loadBuffer(n);break;case"material":r=this._invokeOne(function(o){return o.loadMaterial&&o.loadMaterial(n)});break;case"texture":r=this._invokeOne(function(o){return o.loadTexture&&o.loadTexture(n)});break;case"skin":r=this.loadSkin(n);break;case"animation":r=this._invokeOne(function(o){return o.loadAnimation&&o.loadAnimation(n)});break;case"camera":r=this.loadCamera(n);break;default:if(r=this._invokeOne(function(o){return o!=this&&o.getDependency&&o.getDependency(e,n)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(i,r)}return r}getDependencies(e){let n=this.cache.get(e);if(!n){let i=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];n=Promise.all(r.map(function(o,s){return i.getDependency(e,s)})),this.cache.add(e,n)}return n}loadBuffer(e){let n=this.json.buffers[e],i=this.fileLoader;if(n.type&&n.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+n.type+" buffer type is not supported.");if(n.uri===void 0&&e===0)return Promise.resolve(this.extensions[P.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(o,s){i.load(_e.resolveURL(n.uri,r.path),o,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+n.uri+'".'))})})}loadBufferView(e){let n=this.json.bufferViews[e];return this.getDependency("buffer",n.buffer).then(function(i){let r=n.byteLength||0,o=n.byteOffset||0;return i.slice(o,o+r)})}loadAccessor(e){let n=this,i=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let s=At[r.type],u=Re[r.componentType],a=r.normalized===!0,c=new u(r.count*s);return Promise.resolve(new N(c,s,a))}let o=[];return r.bufferView!==void 0?o.push(this.getDependency("bufferView",r.bufferView)):o.push(null),r.sparse!==void 0&&(o.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),o.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(o).then(function(s){let u=s[0],a=At[r.type],c=Re[r.componentType],h=c.BYTES_PER_ELEMENT,d=h*a,p=r.byteOffset||0,f=r.bufferView!==void 0?i.bufferViews[r.bufferView].byteStride:void 0,g=r.normalized===!0,m,_;if(f&&f!==d){let T=Math.floor(p/f),v="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+T+":"+r.count,R=n.cache.get(v);R||(m=new c(u,T*f,r.count*f/h),R=new pt(m,f/h),n.cache.add(v,R)),_=new ft(R,a,p%f/h,g)}else u===null?m=new c(r.count*a):m=new c(u,p,r.count*a),_=new N(m,a,g);if(r.sparse!==void 0){let T=At.SCALAR,v=Re[r.sparse.indices.componentType],R=r.sparse.indices.byteOffset||0,E=r.sparse.values.byteOffset||0,M=new v(s[1],R,r.sparse.count*T),A=new c(s[2],E,r.sparse.count*a);u!==null&&(_=new N(_.array.slice(),_.itemSize,_.normalized));for(let y=0,C=M.length;y<C;y++){let I=M[y];if(_.setX(I,A[y*a]),a>=2&&_.setY(I,A[y*a+1]),a>=3&&_.setZ(I,A[y*a+2]),a>=4&&_.setW(I,A[y*a+3]),a>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}}return _})}loadTexture(e){let n=this.json,i=this.options,o=n.textures[e].source,s=n.images[o],u=this.textureLoader;if(s.uri){let a=i.manager.getHandler(s.uri);a!==null&&(u=a)}return this.loadTextureImage(e,o,u)}loadTextureImage(e,n,i){let r=this,o=this.json,s=o.textures[e],u=o.images[n],a=(u.uri||u.bufferView)+":"+s.sampler;if(this.textureCache[a])return this.textureCache[a];let c=this.loadImageSource(n,i).then(function(h){h.flipY=!1,h.name=s.name||u.name||"",h.name===""&&typeof u.uri=="string"&&u.uri.startsWith("data:image/")===!1&&(h.name=u.uri);let p=(o.samplers||{})[s.sampler]||{};return h.magFilter=Cr[p.magFilter]||gt,h.minFilter=Cr[p.minFilter]||_t,h.wrapS=Ir[p.wrapS]||Qe,h.wrapT=Ir[p.wrapT]||Qe,r.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[a]=c,c}loadImageSource(e,n){let i=this,r=this.json,o=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let s=r.images[e],u=self.URL||self.webkitURL,a=s.uri||"",c=!1;if(s.bufferView!==void 0)a=i.getDependency("bufferView",s.bufferView).then(function(d){c=!0;let p=new Blob([d],{type:s.mimeType});return a=u.createObjectURL(p),a});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(a).then(function(d){return new Promise(function(p,f){let g=p;n.isImageBitmapLoader===!0&&(g=function(m){let _=new vt(m);_.needsUpdate=!0,p(_)}),n.load(_e.resolveURL(d,o.path),g,void 0,f)})}).then(function(d){return c===!0&&u.revokeObjectURL(a),d.userData.mimeType=s.mimeType||bo(s.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",a),d});return this.sourceCache[e]=h,h}assignTexture(e,n,i,r){let o=this;return this.getDependency("texture",i.index).then(function(s){if(!s)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(s=s.clone(),s.channel=i.texCoord),o.extensions[P.KHR_TEXTURE_TRANSFORM]){let u=i.extensions!==void 0?i.extensions[P.KHR_TEXTURE_TRANSFORM]:void 0;if(u){let a=o.associations.get(s);s=o.extensions[P.KHR_TEXTURE_TRANSFORM].extendTexture(s,u),o.associations.set(s,a)}}return r!==void 0&&(s.colorSpace=r),e[n]=s,s})}assignFinalMaterial(e){let n=e.geometry,i=e.material,r=n.attributes.tangent===void 0,o=n.attributes.color!==void 0,s=n.attributes.normal===void 0;if(e.isPoints){let u="PointsMaterial:"+i.uuid,a=this.cache.get(u);a||(a=new Er,xe.prototype.copy.call(a,i),a.color.copy(i.color),a.map=i.map,a.sizeAttenuation=!1,this.cache.add(u,a)),i=a}else if(e.isLine){let u="LineBasicMaterial:"+i.uuid,a=this.cache.get(u);a||(a=new q,xe.prototype.copy.call(a,i),a.color.copy(i.color),a.map=i.map,this.cache.add(u,a)),i=a}if(r||o||s){let u="ClonedMaterial:"+i.uuid+":";r&&(u+="derivative-tangents:"),o&&(u+="vertex-colors:"),s&&(u+="flat-shading:");let a=this.cache.get(u);a||(a=i.clone(),o&&(a.vertexColors=!0),s&&(a.flatShading=!0),r&&(a.normalScale&&(a.normalScale.y*=-1),a.clearcoatNormalScale&&(a.clearcoatNormalScale.y*=-1)),this.cache.add(u,a),this.associations.set(a,this.associations.get(i))),i=a}e.material=i}getMaterialType(){return xt}loadMaterial(e){let n=this,i=this.json,r=this.extensions,o=i.materials[e],s,u={},a=o.extensions||{},c=[];if(a[P.KHR_MATERIALS_UNLIT]){let d=r[P.KHR_MATERIALS_UNLIT];s=d.getMaterialType(),c.push(d.extendParams(u,o,n))}else{let d=o.pbrMetallicRoughness||{};if(u.color=new U(1,1,1),u.opacity=1,Array.isArray(d.baseColorFactor)){let p=d.baseColorFactor;u.color.setRGB(p[0],p[1],p[2],Q),u.opacity=p[3]}d.baseColorTexture!==void 0&&c.push(n.assignTexture(u,"map",d.baseColorTexture,Te)),u.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,u.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(c.push(n.assignTexture(u,"metalnessMap",d.metallicRoughnessTexture)),c.push(n.assignTexture(u,"roughnessMap",d.metallicRoughnessTexture))),s=this._invokeOne(function(p){return p.getMaterialType&&p.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(p){return p.extendMaterialParams&&p.extendMaterialParams(e,u)})))}o.doubleSided===!0&&(u.side=He);let h=o.alphaMode||yt.OPAQUE;if(h===yt.BLEND?(u.transparent=!0,u.depthWrite=!1):(u.transparent=!1,h===yt.MASK&&(u.alphaTest=o.alphaCutoff!==void 0?o.alphaCutoff:.5)),o.normalTexture!==void 0&&s!==te&&(c.push(n.assignTexture(u,"normalMap",o.normalTexture)),u.normalScale=new Z(1,1),o.normalTexture.scale!==void 0)){let d=o.normalTexture.scale;u.normalScale.set(d,d)}if(o.occlusionTexture!==void 0&&s!==te&&(c.push(n.assignTexture(u,"aoMap",o.occlusionTexture)),o.occlusionTexture.strength!==void 0&&(u.aoMapIntensity=o.occlusionTexture.strength)),o.emissiveFactor!==void 0&&s!==te){let d=o.emissiveFactor;u.emissive=new U().setRGB(d[0],d[1],d[2],Q)}return o.emissiveTexture!==void 0&&s!==te&&c.push(n.assignTexture(u,"emissiveMap",o.emissiveTexture,Te)),Promise.all(c).then(function(){let d=new s(u);return o.name&&(d.name=o.name),ae(d,o),n.associations.set(d,{materials:e}),o.extensions&&de(r,d,o),d})}createUniqueName(e){let n=vr.sanitizeNodeName(e||"");return n in this.nodeNamesUsed?n+"_"+ ++this.nodeNamesUsed[n]:(this.nodeNamesUsed[n]=0,n)}loadGeometries(e){let n=this,i=this.extensions,r=this.primitiveCache;function o(u){return i[P.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(u,n).then(function(a){return Hr(a,u,n)})}let s=[];for(let u=0,a=e.length;u<a;u++){let c=e[u],h=Po(c),d=r[h];if(d)s.push(d.promise);else{let p;c.extensions&&c.extensions[P.KHR_DRACO_MESH_COMPRESSION]?p=o(c):p=Hr(new D,c,n),r[h]={primitive:c,promise:p},s.push(p)}}return Promise.all(s)}loadMesh(e){let n=this,i=this.json,r=this.extensions,o=i.meshes[e],s=o.primitives,u=[];for(let a=0,c=s.length;a<c;a++){let h=s[a].material===void 0?So(this.cache):this.getDependency("material",s[a].material);u.push(h)}return u.push(n.loadGeometries(s)),Promise.all(u).then(function(a){let c=a.slice(0,a.length-1),h=a[a.length-1],d=[];for(let f=0,g=h.length;f<g;f++){let m=h[f],_=s[f],T,v=c[f];if(_.mode===z.TRIANGLES||_.mode===z.TRIANGLE_STRIP||_.mode===z.TRIANGLE_FAN||_.mode===void 0)T=o.isSkinnedMesh===!0?new Ye(m,v):new Be(m,v),T.isSkinnedMesh===!0&&T.normalizeSkinWeights(),_.mode===z.TRIANGLE_STRIP?T.geometry=Mt(T.geometry,Ke):_.mode===z.TRIANGLE_FAN&&(T.geometry=Mt(T.geometry,Oe));else if(_.mode===z.LINES)T=new oe(m,v);else if(_.mode===z.LINE_STRIP)T=new qe(m,v);else if(_.mode===z.LINE_LOOP)T=new ur(m,v);else if(_.mode===z.POINTS)T=new Tr(m,v);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+_.mode);Object.keys(T.geometry.morphAttributes).length>0&&Lo(T,o),T.name=n.createUniqueName(o.name||"mesh_"+e),ae(T,o),_.extensions&&de(r,T,_),n.assignFinalMaterial(T),d.push(T)}for(let f=0,g=d.length;f<g;f++)n.associations.set(d[f],{meshes:e,primitives:f});if(d.length===1)return o.extensions&&de(r,d[0],o),d[0];let p=new G;o.extensions&&de(r,p,o),n.associations.set(p,{meshes:e});for(let f=0,g=d.length;f<g;f++)p.add(d[f]);return p})}loadCamera(e){let n,i=this.json.cameras[e],r=i[i.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?n=new _r(B.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):i.type==="orthographic"&&(n=new gr(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),i.name&&(n.name=this.createUniqueName(i.name)),ae(n,i),Promise.resolve(n)}loadSkin(e){let n=this.json.skins[e],i=[];for(let r=0,o=n.joints.length;r<o;r++)i.push(this._loadNodeShallow(n.joints[r]));return n.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",n.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(r){let o=r.pop(),s=r,u=[],a=[];for(let c=0,h=s.length;c<h;c++){let d=s[c];if(d){u.push(d);let p=new F;o!==null&&p.fromArray(o.array,c*16),a.push(p)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',n.joints[c])}return new Ee(u,a)})}loadAnimation(e){let n=this.json,i=this,r=n.animations[e],o=r.name?r.name:"animation_"+e,s=[],u=[],a=[],c=[],h=[];for(let d=0,p=r.channels.length;d<p;d++){let f=r.channels[d],g=r.samplers[f.sampler],m=f.target,_=m.node,T=r.parameters!==void 0?r.parameters[g.input]:g.input,v=r.parameters!==void 0?r.parameters[g.output]:g.output;m.node!==void 0&&(s.push(this.getDependency("node",_)),u.push(this.getDependency("accessor",T)),a.push(this.getDependency("accessor",v)),c.push(g),h.push(m))}return Promise.all([Promise.all(s),Promise.all(u),Promise.all(a),Promise.all(c),Promise.all(h)]).then(function(d){let p=d[0],f=d[1],g=d[2],m=d[3],_=d[4],T=[];for(let v=0,R=p.length;v<R;v++){let E=p[v],M=f[v],A=g[v],y=m[v],C=_[v];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let I=i._createAnimationTracks(E,M,A,y,C);if(I)for(let H=0;H<I.length;H++)T.push(I[H])}return new Yn(o,void 0,T)})}createNodeMesh(e){let n=this.json,i=this,r=n.nodes[e];return r.mesh===void 0?null:i.getDependency("mesh",r.mesh).then(function(o){let s=i._getNodeRef(i.meshCache,r.mesh,o);return r.weights!==void 0&&s.traverse(function(u){if(u.isMesh)for(let a=0,c=r.weights.length;a<c;a++)u.morphTargetInfluences[a]=r.weights[a]}),s})}loadNode(e){let n=this.json,i=this,r=n.nodes[e],o=i._loadNodeShallow(e),s=[],u=r.children||[];for(let c=0,h=u.length;c<h;c++)s.push(i.getDependency("node",u[c]));let a=r.skin===void 0?Promise.resolve(null):i.getDependency("skin",r.skin);return Promise.all([o,Promise.all(s),a]).then(function(c){let h=c[0],d=c[1],p=c[2];p!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(p,Co)});for(let f=0,g=d.length;f<g;f++)h.add(d[f]);return h})}_loadNodeShallow(e){let n=this.json,i=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let o=n.nodes[e],s=o.name?r.createUniqueName(o.name):"",u=[],a=r._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return a&&u.push(a),o.camera!==void 0&&u.push(r.getDependency("camera",o.camera).then(function(c){return r._getNodeRef(r.cameraCache,o.camera,c)})),r._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){u.push(c)}),this.nodeCache[e]=Promise.all(u).then(function(c){let h;if(o.isBone===!0?h=new $n:c.length>1?h=new G:c.length===1?h=c[0]:h=new K,h!==c[0])for(let d=0,p=c.length;d<p;d++)h.add(c[d]);if(o.name&&(h.userData.name=o.name,h.name=s),ae(h,o),o.extensions&&de(i,h,o),o.matrix!==void 0){let d=new F;d.fromArray(o.matrix),h.applyMatrix4(d)}else o.translation!==void 0&&h.position.fromArray(o.translation),o.rotation!==void 0&&h.quaternion.fromArray(o.rotation),o.scale!==void 0&&h.scale.fromArray(o.scale);return r.associations.has(h)||r.associations.set(h,{}),r.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let n=this.extensions,i=this.json.scenes[e],r=this,o=new G;i.name&&(o.name=r.createUniqueName(i.name)),ae(o,i),i.extensions&&de(n,o,i);let s=i.nodes||[],u=[];for(let a=0,c=s.length;a<c;a++)u.push(r.getDependency("node",s[a]));return Promise.all(u).then(function(a){for(let h=0,d=a.length;h<d;h++)o.add(a[h]);let c=h=>{let d=new Map;for(let[p,f]of r.associations)(p instanceof xe||p instanceof vt)&&d.set(p,f);return h.traverse(p=>{let f=r.associations.get(p);f!=null&&d.set(p,f)}),d};return r.associations=c(o),o})}_createAnimationTracks(e,n,i,r,o){let s=[],u=e.name?e.name:e.uuid,a=[];se[o.path]===se.weights?e.traverse(function(p){p.morphTargetInfluences&&a.push(p.name?p.name:p.uuid)}):a.push(u);let c;switch(se[o.path]){case se.weights:c=Tt;break;case se.rotation:c=Et;break;case se.position:case se.scale:c=Rt;break;default:switch(i.itemSize){case 1:c=Tt;break;case 2:case 3:default:c=Rt;break}break}let h=r.interpolation!==void 0?yo[r.interpolation]:mt,d=this._getArrayFromAccessor(i);for(let p=0,f=a.length;p<f;p++){let g=new c(a[p]+"."+se[o.path],n.array,d,h);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),s.push(g)}return s}_getArrayFromAccessor(e){let n=e.array;if(e.normalized){let i=Kt(n.constructor),r=new Float32Array(n.length);for(let o=0,s=n.length;o<s;o++)r[o]=n[o]*i;n=r}return n}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let r=this instanceof Et?Qt:$e;return new r(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}});function Ti(t,e,n){var i,r;let o=t.parser.json,s=(i=o.nodes)==null?void 0:i[e];if(s==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;let u=s.mesh;if(u==null)return null;let a=(r=o.meshes)==null?void 0:r[u];if(a==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${u}] of glTF but the mesh doesn't exist`),null;let c=a.primitives.length,h=[];return n.traverse(d=>{h.length<c&&d.isMesh&&h.push(d)}),h}function Ur(t,e){return b(this,null,function*(){let n=yield t.parser.getDependency("node",e);return Ti(t,e,n)})}function Dr(t){return b(this,null,function*(){let e=yield t.parser.getDependencies("node"),n=new Map;return e.forEach((i,r)=>{let o=Ti(t,r,i);o!=null&&n.set(r,o)}),n})}function Ei(t){return Math.max(Math.min(t,1),0)}function Li(t){return t.invert?t.invert():t.inverse(),t}function hn(t,e){return t.matrixWorld.decompose(Ko,e,Zo),e}function rt(t){return[Math.atan2(-t.z,t.x),Math.atan2(t.y,Math.sqrt(t.x*t.x+t.z*t.z))]}function ti(t){let e=Math.round(t/2/Math.PI);return t-2*Math.PI*e}function as(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}function gs(t,e){parseInt(ce,10)>=152?t.colorSpace=e:t.encoding=ms[e]}function rn(t){return parseInt(ce,10)>=152?t.colorSpace:vs[t.encoding]}function Ae(t){return Math.pow(t,2.2)}function hi(t,e){return e.set(t.elements[12],t.elements[13],t.elements[14])}function Os(t,e){return t.decompose(Ns,e,Bs),e}function st(t){return t.invert?t.invert():t.inverse(),t}function zs(t,e){let n=[t],i=t.parent;for(;i!==null;)n.unshift(i),i=i.parent;n.forEach(r=>{e(r)})}function Fi(t){return t.invert?t.invert():t.getInverse(la.copy(t)),t}function fa(t,e){let n=[],i=t;for(;i!==null;)n.unshift(i),i=i.parent;n.forEach(r=>{e(r)})}function Vi(t,e){t.children.forEach(n=>{e(n)||Vi(n,e)})}function xi(t){if(Object.values(t).forEach(e=>{e?.isTexture&&e.dispose()}),t.isShaderMaterial){let e=t.uniforms;e&&Object.values(e).forEach(n=>{let i=n.value;i?.isTexture&&i.dispose()})}t.dispose()}function xa(t){let e=t.geometry;e&&e.dispose();let n=t.skeleton;n&&n.dispose();let i=t.material;i&&(Array.isArray(i)?i.forEach(r=>xi(r)):i&&xi(i))}function Ta(t){t.traverse(xa)}function Ea(t,e){var n;let i=(n=e?.experimentalSameBoneCounts)!=null?n:!1,r=[];t.traverse(u=>{u.type==="SkinnedMesh"&&r.push(u)});let o=new Map,s=0;for(let u of r){let c=u.geometry.getAttribute("skinIndex"),h=[],d=[],p={},f=c.array;for(let g=0;g<f.length;g++){let m=f[g];p[m]==null&&(p[m]=h.length,h.push(u.skeleton.bones[m]),d.push(u.skeleton.boneInverses[m])),f[g]=p[m]}c.copyArray(f),c.needsUpdate=!0,o.set(u,{bones:h,boneInverses:d}),s=Math.max(s,h.length)}for(let u of r){let{bones:a,boneInverses:c}=o.get(u);if(i)for(let d=a.length;d<s;d++)a[d]=a[0],c[d]=c[0];let h=new Ee(a,c);u.bind(h,new F)}}function va(t){let e=new Map;t.traverse(n=>{var i,r,o,s;if(!n.isMesh)return;let u=n,a=u.geometry,c=a.index;if(c==null)return;let h=e.get(a);if(h!=null){u.geometry=h;return}let d=new D;d.name=a.name,d.morphTargetsRelative=a.morphTargetsRelative,a.groups.forEach(m=>{d.addGroup(m.start,m.count,m.materialIndex)}),d.boundingBox=(r=(i=a.boundingBox)==null?void 0:i.clone())!=null?r:null,d.boundingSphere=(s=(o=a.boundingSphere)==null?void 0:o.clone())!=null?s:null,d.setDrawRange(a.drawRange.start,a.drawRange.count),d.userData=a.userData,e.set(a,d);let p=[],f=[];{let m=c.array,_=new m.constructor(m.length),T=0;for(let v=0;v<m.length;v++){let R=m[v],E=p[R];E==null&&(p[R]=T,f[T]=R,E=T,T++),_[v]=E}d.setIndex(new N(_,1,!1))}Object.keys(a.attributes).forEach(m=>{let _=a.attributes[m];if(_.isInterleavedBufferAttribute)throw new Error("removeUnnecessaryVertices: InterleavedBufferAttribute is not supported");let T=_.array,{itemSize:v,normalized:R}=_,E=new T.constructor(f.length*v);f.forEach((M,A)=>{for(let y=0;y<v;y++)E[A*v+y]=T[M*v+y]}),d.setAttribute(m,new N(E,v,R))});let g=!0;Object.keys(a.morphAttributes).forEach(m=>{d.morphAttributes[m]=[];let _=a.morphAttributes[m];for(let T=0;T<_.length;T++){let v=_[T];if(v.isInterleavedBufferAttribute)throw new Error("removeUnnecessaryVertices: InterleavedBufferAttribute is not supported");let R=v.array,{itemSize:E,normalized:M}=v,A=new R.constructor(f.length*E);f.forEach((y,C)=>{for(let I=0;I<E;I++)A[C*E+I]=R[y*E+I]}),g=g&&A.every(y=>y===0),d.morphAttributes[m][T]=new N(A,E,M)}}),g&&(d.morphAttributes={}),u.geometry=d}),Array.from(e.keys()).forEach(n=>{n.dispose()})}function Ra(t){var e;((e=t.meta)==null?void 0:e.metaVersion)==="0"&&(t.scene.rotation.y=Math.PI)}var Je,b,Or,cn,Fr,De,Ho,No,Ri,Vr,Gr,kr,Ai,Wr,Bo,Si,Oo,mn,zr,Uo,Do,jr,Xr,Fo,qr,$t,Vo,he,pe,dn,Jt,Go,ko,Qr,Yr,Wo,zo,Kr,jo,Zr,Xo,et,$r,Fe,Jr,ei,qo,Qo,Yo,Ko,Zo,ni,$o,Jo,es,ts,en,ri,ns,tn,Ci,rs,is,$,Me,j,it,pn,ii,os,tt,ss,ls,us,cs,ds,hs,oi,ps,fs,si,ai,me,ms,_s,xs,Ts,Es,nn,vs,Rs,Ms,Hi,As,ys,Ni,Ss,ws,Ls,Ps,li,bs,Cs,ui,J,ci,Is,Hs,di,le,on,Ns,Bs,gn,Us,Ds,Fs,Vs,Gs,ks,Ws,js,Xs,qs,Qs,Ys,Ks,Zs,$s,Js,Bi,ea,nt,_n,sn,fe,Oi,an,pi,Ui,Di,ee,ta,na,ra,ia,ln,oa,sa,aa,un,la,ua,ca,ne,Ve,da,ye,fi,Ge,mi,Se,ha,pa,gi,_i,ma,ga,Gi,_a,ki,Pe,Wi=Xe(()=>{w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();w();Je=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),b=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),Or=class extends K{constructor(t){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${t}`,this.expressionName=t,this.type="VRMExpression",this.visible=!1}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.weight?1:0:this.overrideBlink==="blend"?this.weight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.weight?1:0:this.overrideLookAt==="blend"?this.weight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.weight?1:0:this.overrideMouth==="blend"?this.weight:0}addBind(t){this._binds.push(t)}applyWeight(t){var e;let n=this.isBinary?this.weight<=.5?0:1:this.weight;n*=(e=t?.multiplier)!=null?e:1,this._binds.forEach(i=>i.applyWeight(n))}clearAppliedWeight(){this._binds.forEach(t=>t.clearAppliedWeight())}};cn={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};Fr=class vi{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){let e={},n=new Set(Object.values(cn));return Object.entries(this._expressionMap).forEach(([i,r])=>{n.has(i)&&(e[i]=r)}),e}get customExpressionMap(){let e={},n=new Set(Object.values(cn));return Object.entries(this._expressionMap).forEach(([i,r])=>{n.has(i)||(e[i]=r)}),e}copy(e){return this._expressions.concat().forEach(i=>{this.unregisterExpression(i)}),e._expressions.forEach(i=>{this.registerExpression(i)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new vi().copy(this)}getExpression(e){var n;return(n=this._expressionMap[e])!=null?n:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){let n=this._expressions.indexOf(e);n===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(n,1),delete this._expressionMap[e.expressionName]}getValue(e){var n;let i=this.getExpression(e);return(n=i?.weight)!=null?n:null}setValue(e,n){let i=this.getExpression(e);i&&(i.weight=Ei(n))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){let n=this.getExpression(e);return n?`${n.name}.weight`:null}update(){let e=this._calculateWeightMultipliers();this._expressions.forEach(n=>{n.clearAppliedWeight()}),this._expressions.forEach(n=>{let i=1,r=n.expressionName;this.blinkExpressionNames.indexOf(r)!==-1&&(i*=e.blink),this.lookAtExpressionNames.indexOf(r)!==-1&&(i*=e.lookAt),this.mouthExpressionNames.indexOf(r)!==-1&&(i*=e.mouth),n.applyWeight({multiplier:i})})}_calculateWeightMultipliers(){let e=1,n=1,i=1;return this._expressions.forEach(r=>{e-=r.overrideBlinkAmount,n-=r.overrideLookAtAmount,i-=r.overrideMouthAmount}),e=Math.max(0,e),n=Math.max(0,n),i=Math.max(0,i),{blink:e,lookAt:n,mouth:i}}},De={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",MatcapColor:"matcapColor",RimColor:"rimColor",OutlineColor:"outlineColor"},Ho={_Color:De.Color,_EmissionColor:De.EmissionColor,_ShadeColor:De.ShadeColor,_RimColor:De.RimColor,_OutlineColor:De.OutlineColor},No=new U,Ri=class Mi{constructor({material:e,type:n,targetValue:i,targetAlpha:r}){this.material=e,this.type=n,this.targetValue=i,this.targetAlpha=r??1;let o=this._initColorBindState(),s=this._initAlphaBindState();this._state={color:o,alpha:s}}applyWeight(e){let{color:n,alpha:i}=this._state;if(n!=null){let{propertyName:r,deltaValue:o}=n,s=this.material[r];s?.add(No.copy(o).multiplyScalar(e))}if(i!=null){let{propertyName:r,deltaValue:o}=i;this.material[r]!=null&&(this.material[r]+=o*e)}}clearAppliedWeight(){let{color:e,alpha:n}=this._state;if(e!=null){let{propertyName:i,initialValue:r}=e,o=this.material[i];o?.copy(r)}if(n!=null){let{propertyName:i,initialValue:r}=n;this.material[i]!=null&&(this.material[i]=r)}}_initColorBindState(){var e,n,i;let{material:r,type:o,targetValue:s}=this,u=this._getPropertyNameMap(),a=(n=(e=u?.[o])==null?void 0:e[0])!=null?n:null;if(a==null)return console.warn(`Tried to add a material color bind to the material ${(i=r.name)!=null?i:"(no name)"}, the type ${o} but the material or the type is not supported.`),null;let h=r[a].clone(),d=new U(s.r-h.r,s.g-h.g,s.b-h.b);return{propertyName:a,initialValue:h,deltaValue:d}}_initAlphaBindState(){var e,n,i;let{material:r,type:o,targetAlpha:s}=this,u=this._getPropertyNameMap(),a=(n=(e=u?.[o])==null?void 0:e[1])!=null?n:null;if(a==null&&s!==1)return console.warn(`Tried to add a material alpha bind to the material ${(i=r.name)!=null?i:"(no name)"}, the type ${o} but the material or the type does not support alpha.`),null;if(a==null)return null;let c=r[a],h=s-c;return{propertyName:a,initialValue:c,deltaValue:h}}_getPropertyNameMap(){var e,n;return(n=(e=Object.entries(Mi._propertyNameMapMap).find(([i])=>this.material[i]===!0))==null?void 0:e[1])!=null?n:null}};Ri._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};Vr=Ri,Gr=class{constructor({primitives:t,index:e,weight:n}){this.primitives=t,this.index=e,this.weight=n}applyWeight(t){this.primitives.forEach(e=>{var n;((n=e.morphTargetInfluences)==null?void 0:n[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*t)})}clearAppliedWeight(){this.primitives.forEach(t=>{var e;((e=t.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(t.morphTargetInfluences[this.index]=0)})}},kr=new Z,Ai=class yi{constructor({material:e,scale:n,offset:i}){var r,o;this.material=e,this.scale=n,this.offset=i;let s=(r=Object.entries(yi._propertyNamesMap).find(([u])=>e[u]===!0))==null?void 0:r[1];s==null?(console.warn(`Tried to add a texture transform bind to the material ${(o=e.name)!=null?o:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],s.forEach(u=>{var a;let c=(a=e[u])==null?void 0:a.clone();if(!c)return null;e[u]=c;let h=c.offset.clone(),d=c.repeat.clone(),p=i.clone().sub(h),f=n.clone().sub(d);this._properties.push({name:u,initialOffset:h,deltaOffset:p,initialScale:d,deltaScale:f})}))}applyWeight(e){this._properties.forEach(n=>{let i=this.material[n.name];i!==void 0&&(i.offset.add(kr.copy(n.deltaOffset).multiplyScalar(e)),i.repeat.add(kr.copy(n.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{let n=this.material[e.name];n!==void 0&&(n.offset.copy(e.initialOffset),n.repeat.copy(e.initialScale))})}};Ai._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};Wr=Ai,Bo=new Set(["1.0","1.0-beta"]),Si=class wi{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return b(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return b(this,null,function*(){let n=yield this._v1Import(e);if(n)return n;let i=yield this._v0Import(e);return i||null})}_v1Import(e){return b(this,null,function*(){var n,i;let r=this.parser.json;if(!(((n=r.extensionsUsed)==null?void 0:n.indexOf("VRMC_vrm"))!==-1))return null;let s=(i=r.extensions)==null?void 0:i.VRMC_vrm;if(!s)return null;let u=s.specVersion;if(!Bo.has(u))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${u}"`),null;let a=s.expressions;if(!a)return null;let c=new Set(Object.values(cn)),h=new Map;a.preset!=null&&Object.entries(a.preset).forEach(([p,f])=>{if(f!=null){if(!c.has(p)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${p}" detected. Ignoring the expression`);return}h.set(p,f)}}),a.custom!=null&&Object.entries(a.custom).forEach(([p,f])=>{if(c.has(p)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${p}". Ignoring the expression`);return}h.set(p,f)});let d=new Fr;return yield Promise.all(Array.from(h.entries()).map(p=>b(this,[p],function*([f,g]){var m,_,T,v,R,E,M;let A=new Or(f);if(e.scene.add(A),A.isBinary=(m=g.isBinary)!=null?m:!1,A.overrideBlink=(_=g.overrideBlink)!=null?_:"none",A.overrideLookAt=(T=g.overrideLookAt)!=null?T:"none",A.overrideMouth=(v=g.overrideMouth)!=null?v:"none",(R=g.morphTargetBinds)==null||R.forEach(y=>b(this,null,function*(){var C;if(y.node===void 0||y.index===void 0)return;let I=yield Ur(e,y.node),H=y.index;if(!I.every(O=>Array.isArray(O.morphTargetInfluences)&&H<O.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${g.name} attempts to index morph #${H} but not found.`);return}A.addBind(new Gr({primitives:I,index:H,weight:(C=y.weight)!=null?C:1}))})),g.materialColorBinds||g.textureTransformBinds){let y=[];e.scene.traverse(C=>{let I=C.material;I&&y.push(I)}),(E=g.materialColorBinds)==null||E.forEach(C=>b(this,null,function*(){y.filter(H=>{var O;let V=(O=this.parser.associations.get(H))==null?void 0:O.materials;return C.material===V}).forEach(H=>{A.addBind(new Vr({material:H,type:C.type,targetValue:new U().fromArray(C.targetValue),targetAlpha:C.targetValue[3]}))})})),(M=g.textureTransformBinds)==null||M.forEach(C=>b(this,null,function*(){y.filter(H=>{var O;let V=(O=this.parser.associations.get(H))==null?void 0:O.materials;return C.material===V}).forEach(H=>{var O,V;A.addBind(new Wr({material:H,offset:new Z().fromArray((O=C.offset)!=null?O:[0,0]),scale:new Z().fromArray((V=C.scale)!=null?V:[1,1])}))})}))}d.registerExpression(A)}))),d})}_v0Import(e){return b(this,null,function*(){var n;let i=this.parser.json,r=(n=i.extensions)==null?void 0:n.VRM;if(!r)return null;let o=r.blendShapeMaster;if(!o)return null;let s=new Fr,u=o.blendShapeGroups;if(!u)return s;let a=new Set;return yield Promise.all(u.map(c=>b(this,null,function*(){var h;let d=c.presetName,p=d!=null&&wi.v0v1PresetNameMap[d]||null,f=p??c.name;if(f==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(a.has(f)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${d} has duplicated entries. Ignoring the expression`);return}a.add(f);let g=new Or(f);e.scene.add(g),g.isBinary=(h=c.isBinary)!=null?h:!1,c.binds&&c.binds.forEach(_=>b(this,null,function*(){var T;if(_.mesh===void 0||_.index===void 0)return;let v=[];(T=i.nodes)==null||T.forEach((E,M)=>{E.mesh===_.mesh&&v.push(M)});let R=_.index;yield Promise.all(v.map(E=>b(this,null,function*(){var M;let A=yield Ur(e,E);if(!A.every(y=>Array.isArray(y.morphTargetInfluences)&&R<y.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${R}th morph but not found.`);return}g.addBind(new Gr({primitives:A,index:R,weight:.01*((M=_.weight)!=null?M:100)}))})))}));let m=c.materialValues;m&&m.length!==0&&m.forEach(_=>{if(_.materialName===void 0||_.propertyName===void 0||_.targetValue===void 0)return;let T=[];e.scene.traverse(R=>{if(R.material){let E=R.material;Array.isArray(E)?T.push(...E.filter(M=>(M.name===_.materialName||M.name===_.materialName+" (Outline)")&&T.indexOf(M)===-1)):E.name===_.materialName&&T.indexOf(E)===-1&&T.push(E)}});let v=_.propertyName;T.forEach(R=>{if(v==="_MainTex_ST"){let M=new Z(_.targetValue[0],_.targetValue[1]),A=new Z(_.targetValue[2],_.targetValue[3]);A.y=1-A.y-M.y,g.addBind(new Wr({material:R,scale:M,offset:A}));return}let E=Ho[v];if(E){g.addBind(new Vr({material:R,type:E,targetValue:new U().fromArray(_.targetValue),targetAlpha:_.targetValue[3]}));return}console.warn(v+" is not supported")})}),s.registerExpression(g)}))),s})}};Si.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};Oo=Si,mn=class we{constructor(e,n){this._firstPersonOnlyLayer=we.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=we.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=n}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(n=>({meshes:n.meshes.concat(),type:n.type})),this}clone(){return new we(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=we.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:n=we.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=n,this.meshAnnotations.forEach(i=>{i.meshes.forEach(r=>{i.type==="firstPersonOnly"?(r.layers.set(this._firstPersonOnlyLayer),r.traverse(o=>o.layers.set(this._firstPersonOnlyLayer))):i.type==="thirdPersonOnly"?(r.layers.set(this._thirdPersonOnlyLayer),r.traverse(o=>o.layers.set(this._thirdPersonOnlyLayer))):i.type==="auto"&&this._createHeadlessModel(r)})}),this._initializedLayers=!0)}_excludeTriangles(e,n,i,r){let o=0;if(n!=null&&n.length>0)for(let s=0;s<e.length;s+=3){let u=e[s],a=e[s+1],c=e[s+2],h=n[u],d=i[u];if(h[0]>0&&r.includes(d[0])||h[1]>0&&r.includes(d[1])||h[2]>0&&r.includes(d[2])||h[3]>0&&r.includes(d[3]))continue;let p=n[a],f=i[a];if(p[0]>0&&r.includes(f[0])||p[1]>0&&r.includes(f[1])||p[2]>0&&r.includes(f[2])||p[3]>0&&r.includes(f[3]))continue;let g=n[c],m=i[c];g[0]>0&&r.includes(m[0])||g[1]>0&&r.includes(m[1])||g[2]>0&&r.includes(m[2])||g[3]>0&&r.includes(m[3])||(e[o++]=u,e[o++]=a,e[o++]=c)}return o}_createErasedMesh(e,n){let i=new Ye(e.geometry.clone(),e.material);i.name=`${e.name}(erase)`,i.frustumCulled=e.frustumCulled,i.layers.set(this._firstPersonOnlyLayer);let r=i.geometry,o=r.getAttribute("skinIndex"),s=o instanceof dt?[]:o.array,u=[];for(let m=0;m<s.length;m+=4)u.push([s[m],s[m+1],s[m+2],s[m+3]]);let a=r.getAttribute("skinWeight"),c=a instanceof dt?[]:a.array,h=[];for(let m=0;m<c.length;m+=4)h.push([c[m],c[m+1],c[m+2],c[m+3]]);let d=r.getIndex();if(!d)throw new Error("The geometry doesn't have an index buffer");let p=Array.from(d.array),f=this._excludeTriangles(p,h,u,n),g=[];for(let m=0;m<f;m++)g[m]=p[m];return r.setIndex(g),e.onBeforeRender&&(i.onBeforeRender=e.onBeforeRender),i.bind(new Ee(e.skeleton.bones,e.skeleton.boneInverses),new F),i}_createHeadlessModelForSkinnedMesh(e,n){let i=[];if(n.skeleton.bones.forEach((o,s)=>{this._isEraseTarget(o)&&i.push(s)}),!i.length){n.layers.enable(this._thirdPersonOnlyLayer),n.layers.enable(this._firstPersonOnlyLayer);return}n.layers.set(this._thirdPersonOnlyLayer);let r=this._createErasedMesh(n,i);e.add(r)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(n=>n.layers.set(this._thirdPersonOnlyLayer));else{let n=new G;n.name=`_headless_${e.name}`,n.layers.set(this._firstPersonOnlyLayer),e.parent.add(n),e.children.filter(i=>i.type==="SkinnedMesh").forEach(i=>{let r=i;this._createHeadlessModelForSkinnedMesh(n,r)})}else if(e.type==="SkinnedMesh"){let n=e;this._createHeadlessModelForSkinnedMesh(e.parent,n)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(n=>n.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};mn.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;mn.DEFAULT_THIRDPERSON_ONLY_LAYER=10;zr=mn,Uo=new Set(["1.0","1.0-beta"]),Do=class{get name(){return"VRMFirstPersonLoaderPlugin"}constructor(t){this.parser=t}afterRoot(t){return b(this,null,function*(){let e=t.userData.vrmHumanoid;if(e!==null){if(e===void 0)throw new Error("VRMFirstPersonLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");t.userData.vrmFirstPerson=yield this._import(t,e)}})}_import(t,e){return b(this,null,function*(){if(e==null)return null;let n=yield this._v1Import(t,e);if(n)return n;let i=yield this._v0Import(t,e);return i||null})}_v1Import(t,e){return b(this,null,function*(){var n,i;let r=this.parser.json;if(!(((n=r.extensionsUsed)==null?void 0:n.indexOf("VRMC_vrm"))!==-1))return null;let s=(i=r.extensions)==null?void 0:i.VRMC_vrm;if(!s)return null;let u=s.specVersion;if(!Uo.has(u))return console.warn(`VRMFirstPersonLoaderPlugin: Unknown VRMC_vrm specVersion "${u}"`),null;let a=s.firstPerson;if(!a)return null;let c=[],h=yield Dr(t);return Array.from(h.entries()).forEach(([d,p])=>{var f;let g=a.meshAnnotations?a.meshAnnotations.find(m=>m.node===d):void 0;c.push({meshes:p,type:(f=g?.type)!=null?f:"both"})}),new zr(e,c)})}_v0Import(t,e){return b(this,null,function*(){var n;let i=this.parser.json,r=(n=i.extensions)==null?void 0:n.VRM;if(!r)return null;let o=r.firstPerson;if(!o)return null;let s=[],u=yield Dr(t);return Array.from(u.entries()).forEach(([a,c])=>{let h=i.nodes[a],d=o.meshAnnotations?o.meshAnnotations.find(p=>p.mesh===h.mesh):void 0;s.push({meshes:c,type:this._convertV0FlagToV1Type(d?.firstPersonFlag)})}),new zr(e,s)})}_convertV0FlagToV1Type(t){return t==="FirstPersonOnly"?"firstPersonOnly":t==="ThirdPersonOnly"?"thirdPersonOnly":t==="Auto"?"auto":"both"}},jr=new x,Xr=new x,Fo=new S,qr=class extends G{constructor(t){super(),this.vrmHumanoid=t,this._boneAxesMap=new Map,Object.values(t.humanBones).forEach(e=>{let n=new Kn(1);n.matrixAutoUpdate=!1,n.material.depthTest=!1,n.material.depthWrite=!1,this.add(n),this._boneAxesMap.set(e,n)})}dispose(){Array.from(this._boneAxesMap.values()).forEach(t=>{t.geometry.dispose(),t.material.dispose()})}updateMatrixWorld(t){Array.from(this._boneAxesMap.entries()).forEach(([e,n])=>{e.node.updateWorldMatrix(!0,!1),e.node.matrixWorld.decompose(jr,Fo,Xr);let i=jr.set(.1,.1,.1).divide(Xr);n.matrix.copy(e.node.matrixWorld).scale(i)}),super.updateMatrixWorld(t)}},$t=["hips","spine","chest","upperChest","neck","head","leftEye","rightEye","jaw","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftThumbMetacarpal","leftThumbProximal","leftThumbDistal","leftIndexProximal","leftIndexIntermediate","leftIndexDistal","leftMiddleProximal","leftMiddleIntermediate","leftMiddleDistal","leftRingProximal","leftRingIntermediate","leftRingDistal","leftLittleProximal","leftLittleIntermediate","leftLittleDistal","rightThumbMetacarpal","rightThumbProximal","rightThumbDistal","rightIndexProximal","rightIndexIntermediate","rightIndexDistal","rightMiddleProximal","rightMiddleIntermediate","rightMiddleDistal","rightRingProximal","rightRingIntermediate","rightRingDistal","rightLittleProximal","rightLittleIntermediate","rightLittleDistal"],Vo={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};he=new x,pe=new S,dn=class{constructor(t){this.humanBones=t,this.restPose=this.getAbsolutePose()}getAbsolutePose(){let t={};return Object.keys(this.humanBones).forEach(e=>{let n=e,i=this.getBoneNode(n);i&&(he.copy(i.position),pe.copy(i.quaternion),t[n]={position:he.toArray(),rotation:pe.toArray()})}),t}getPose(){let t={};return Object.keys(this.humanBones).forEach(e=>{let n=e,i=this.getBoneNode(n);if(!i)return;he.set(0,0,0),pe.identity();let r=this.restPose[n];r?.position&&he.fromArray(r.position).negate(),r?.rotation&&Li(pe.fromArray(r.rotation)),he.add(i.position),pe.premultiply(i.quaternion),t[n]={position:he.toArray(),rotation:pe.toArray()}}),t}setPose(t){Object.entries(t).forEach(([e,n])=>{let i=e,r=this.getBoneNode(i);if(!r)return;let o=this.restPose[i];o&&(n?.position&&(r.position.fromArray(n.position),o.position&&r.position.add(he.fromArray(o.position))),n?.rotation&&(r.quaternion.fromArray(n.rotation),o.rotation&&r.quaternion.multiply(pe.fromArray(o.rotation))))})}resetPose(){Object.entries(this.restPose).forEach(([t,e])=>{let n=this.getBoneNode(t);n&&(e?.position&&n.position.fromArray(e.position),e?.rotation&&n.quaternion.fromArray(e.rotation))})}getBone(t){var e;return(e=this.humanBones[t])!=null?e:void 0}getBoneNode(t){var e,n;return(n=(e=this.humanBones[t])==null?void 0:e.node)!=null?n:null}},Jt=new x,Go=new S,ko=new x,Qr=class Pi extends dn{static _setupTransforms(e){let n=new K;n.name="VRMHumanoidRig";let i={},r={},o={},s={};$t.forEach(a=>{var c;let h=e.getBoneNode(a);if(h){let d=new x,p=new S;h.updateWorldMatrix(!0,!1),h.matrixWorld.decompose(d,p,Jt),i[a]=d,r[a]=p,o[a]=h.quaternion.clone();let f=new S;(c=h.parent)==null||c.matrixWorld.decompose(Jt,f,Jt),s[a]=f}});let u={};return $t.forEach(a=>{var c;let h=e.getBoneNode(a);if(h){let d=i[a],p=a,f;for(;f==null&&(p=Vo[p],p!=null);)f=i[p];let g=new K;g.name="Normalized_"+h.name,(p?(c=u[p])==null?void 0:c.node:n).add(g),g.position.copy(d),f&&g.position.sub(f),u[a]={node:g}}}),{rigBones:u,root:n,parentWorldRotations:s,boneRotations:o}}constructor(e){let{rigBones:n,root:i,parentWorldRotations:r,boneRotations:o}=Pi._setupTransforms(e);super(n),this.original=e,this.root=i,this._parentWorldRotations=r,this._boneRotations=o}update(){$t.forEach(e=>{let n=this.original.getBoneNode(e);if(n!=null){let i=this.getBoneNode(e),r=this._parentWorldRotations[e],o=Go.copy(r).invert(),s=this._boneRotations[e];if(n.quaternion.copy(i.quaternion).multiply(r).premultiply(o).multiply(s),e==="hips"){let u=i.getWorldPosition(ko);n.parent.updateWorldMatrix(!0,!1);let a=n.parent.matrixWorld,c=u.applyMatrix4(a.invert());n.position.copy(c)}}})}},Yr=class bi{get restPose(){return console.warn("VRMHumanoid: restPose is deprecated. Use either rawRestPose or normalizedRestPose instead."),this.rawRestPose}get rawRestPose(){return this._rawHumanBones.restPose}get normalizedRestPose(){return this._normalizedHumanBones.restPose}get humanBones(){return this._rawHumanBones.humanBones}get rawHumanBones(){return this._rawHumanBones.humanBones}get normalizedHumanBones(){return this._normalizedHumanBones.humanBones}get normalizedHumanBonesRoot(){return this._normalizedHumanBones.root}constructor(e,n){var i;this.autoUpdateHumanBones=(i=n?.autoUpdateHumanBones)!=null?i:!0,this._rawHumanBones=new dn(e),this._normalizedHumanBones=new Qr(this._rawHumanBones)}copy(e){return this.autoUpdateHumanBones=e.autoUpdateHumanBones,this._rawHumanBones=new dn(e.humanBones),this._normalizedHumanBones=new Qr(this._rawHumanBones),this}clone(){return new bi(this.humanBones,{autoUpdateHumanBones:this.autoUpdateHumanBones}).copy(this)}getAbsolutePose(){return console.warn("VRMHumanoid: getAbsolutePose() is deprecated. Use either getRawAbsolutePose() or getNormalizedAbsolutePose() instead."),this.getRawAbsolutePose()}getRawAbsolutePose(){return this._rawHumanBones.getAbsolutePose()}getNormalizedAbsolutePose(){return this._normalizedHumanBones.getAbsolutePose()}getPose(){return console.warn("VRMHumanoid: getPose() is deprecated. Use either getRawPose() or getNormalizedPose() instead."),this.getRawPose()}getRawPose(){return this._rawHumanBones.getPose()}getNormalizedPose(){return this._normalizedHumanBones.getPose()}setPose(e){return console.warn("VRMHumanoid: setPose() is deprecated. Use either setRawPose() or setNormalizedPose() instead."),this.setRawPose(e)}setRawPose(e){return this._rawHumanBones.setPose(e)}setNormalizedPose(e){return this._normalizedHumanBones.setPose(e)}resetPose(){return console.warn("VRMHumanoid: resetPose() is deprecated. Use either resetRawPose() or resetNormalizedPose() instead."),this.resetRawPose()}resetRawPose(){return this._rawHumanBones.resetPose()}resetNormalizedPose(){return this._normalizedHumanBones.resetPose()}getBone(e){return console.warn("VRMHumanoid: getBone() is deprecated. Use either getRawBone() or getNormalizedBone() instead."),this.getRawBone(e)}getRawBone(e){return this._rawHumanBones.getBone(e)}getNormalizedBone(e){return this._normalizedHumanBones.getBone(e)}getBoneNode(e){return console.warn("VRMHumanoid: getBoneNode() is deprecated. Use either getRawBoneNode() or getNormalizedBoneNode() instead."),this.getRawBoneNode(e)}getRawBoneNode(e){return this._rawHumanBones.getBoneNode(e)}getNormalizedBoneNode(e){return this._normalizedHumanBones.getBoneNode(e)}update(){this.autoUpdateHumanBones&&this._normalizedHumanBones.update()}},Wo={Hips:"hips",Spine:"spine",Head:"head",LeftUpperLeg:"leftUpperLeg",LeftLowerLeg:"leftLowerLeg",LeftFoot:"leftFoot",RightUpperLeg:"rightUpperLeg",RightLowerLeg:"rightLowerLeg",RightFoot:"rightFoot",LeftUpperArm:"leftUpperArm",LeftLowerArm:"leftLowerArm",LeftHand:"leftHand",RightUpperArm:"rightUpperArm",RightLowerArm:"rightLowerArm",RightHand:"rightHand"},zo=new Set(["1.0","1.0-beta"]),Kr={leftThumbProximal:"leftThumbMetacarpal",leftThumbIntermediate:"leftThumbProximal",rightThumbProximal:"rightThumbMetacarpal",rightThumbIntermediate:"rightThumbProximal"},jo=class{get name(){return"VRMHumanoidLoaderPlugin"}constructor(t,e){this.parser=t,this.helperRoot=e?.helperRoot,this.autoUpdateHumanBones=e?.autoUpdateHumanBones}afterRoot(t){return b(this,null,function*(){t.userData.vrmHumanoid=yield this._import(t)})}_import(t){return b(this,null,function*(){let e=yield this._v1Import(t);if(e)return e;let n=yield this._v0Import(t);return n||null})}_v1Import(t){return b(this,null,function*(){var e,n;let i=this.parser.json;if(!(((e=i.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;let o=(n=i.extensions)==null?void 0:n.VRMC_vrm;if(!o)return null;let s=o.specVersion;if(!zo.has(s))return console.warn(`VRMHumanoidLoaderPlugin: Unknown VRMC_vrm specVersion "${s}"`),null;let u=o.humanoid;if(!u)return null;let a=u.humanBones.leftThumbIntermediate!=null||u.humanBones.rightThumbIntermediate!=null,c={};u.humanBones!=null&&(yield Promise.all(Object.entries(u.humanBones).map(d=>b(this,[d],function*([p,f]){let g=p,m=f.node;if(a){let T=Kr[g];T!=null&&(g=T)}let _=yield this.parser.getDependency("node",m);if(_==null){console.warn(`A glTF node bound to the humanoid bone ${g} (index = ${m}) does not exist`);return}c[g]={node:_}}))));let h=new Yr(this._ensureRequiredBonesExist(c),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(t.scene.add(h.normalizedHumanBonesRoot),this.helperRoot){let d=new qr(h);this.helperRoot.add(d),d.renderOrder=this.helperRoot.renderOrder}return h})}_v0Import(t){return b(this,null,function*(){var e;let i=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!i)return null;let r=i.humanoid;if(!r)return null;let o={};r.humanBones!=null&&(yield Promise.all(r.humanBones.map(u=>b(this,null,function*(){let a=u.bone,c=u.node;if(a==null||c==null)return;let h=yield this.parser.getDependency("node",c);if(h==null){console.warn(`A glTF node bound to the humanoid bone ${a} (index = ${c}) does not exist`);return}let d=Kr[a],p=d??a;if(o[p]!=null){console.warn(`Multiple bone entries for ${p} detected (index = ${c}), ignoring duplicated entries.`);return}o[p]={node:h}}))));let s=new Yr(this._ensureRequiredBonesExist(o),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(t.scene.add(s.normalizedHumanBonesRoot),this.helperRoot){let u=new qr(s);this.helperRoot.add(u),u.renderOrder=this.helperRoot.renderOrder}return s})}_ensureRequiredBonesExist(t){let e=Object.values(Wo).filter(n=>t[n]==null);if(e.length>0)throw new Error(`VRMHumanoidLoaderPlugin: These humanoid bones are required but not exist: ${e.join(", ")}`);return t}},Zr=class extends D{constructor(){super(),this._currentTheta=0,this._currentRadius=0,this.theta=0,this.radius=0,this._currentTheta=0,this._currentRadius=0,this._attrPos=new N(new Float32Array(65*3),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(3*63),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1;this._currentTheta!==this.theta&&(this._currentTheta=this.theta,t=!0),this._currentRadius!==this.radius&&(this._currentRadius=this.radius,t=!0),t&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,0,0,0);for(let t=0;t<64;t++){let e=t/63*this._currentTheta;this._attrPos.setXYZ(t+1,this._currentRadius*Math.sin(e),0,this._currentRadius*Math.cos(e))}this._attrPos.needsUpdate=!0}_buildIndex(){for(let t=0;t<63;t++)this._attrIndex.setXYZ(t*3,0,t+1,t+2);this._attrIndex.needsUpdate=!0}},Xo=class extends D{constructor(){super(),this.radius=0,this._currentRadius=0,this.tail=new x,this._currentTail=new x,this._attrPos=new N(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1;this._currentRadius!==this.radius&&(this._currentRadius=this.radius,t=!0),this._currentTail.equals(this.tail)||(this._currentTail.copy(this.tail),t=!0),t&&this._buildPosition()}_buildPosition(){for(let t=0;t<32;t++){let e=t/16*Math.PI;this._attrPos.setXYZ(t,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+t,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+t,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let t=0;t<32;t++){let e=(t+1)%32;this._attrIndex.setXY(t*2,t,e),this._attrIndex.setXY(64+t*2,32+t,32+e),this._attrIndex.setXY(128+t*2,64+t,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},et=new S,$r=new S,Fe=new x,Jr=new x,ei=Math.sqrt(2)/2,qo=new S(0,0,-ei,ei),Qo=new x(0,1,0),Yo=class extends G{constructor(t){super(),this.matrixAutoUpdate=!1,this.vrmLookAt=t;{let e=new Zr;e.radius=.5;let n=new te({color:65280,transparent:!0,opacity:.5,side:He,depthTest:!1,depthWrite:!1});this._meshPitch=new Be(e,n),this.add(this._meshPitch)}{let e=new Zr;e.radius=.5;let n=new te({color:16711680,transparent:!0,opacity:.5,side:He,depthTest:!1,depthWrite:!1});this._meshYaw=new Be(e,n),this.add(this._meshYaw)}{let e=new Xo;e.radius=.1;let n=new q({color:16777215,depthTest:!1,depthWrite:!1});this._lineTarget=new oe(e,n),this._lineTarget.frustumCulled=!1,this.add(this._lineTarget)}}dispose(){this._meshYaw.geometry.dispose(),this._meshYaw.material.dispose(),this._meshPitch.geometry.dispose(),this._meshPitch.material.dispose(),this._lineTarget.geometry.dispose(),this._lineTarget.material.dispose()}updateMatrixWorld(t){let e=B.DEG2RAD*this.vrmLookAt.yaw;this._meshYaw.geometry.theta=e,this._meshYaw.geometry.update();let n=B.DEG2RAD*this.vrmLookAt.pitch;this._meshPitch.geometry.theta=n,this._meshPitch.geometry.update(),this.vrmLookAt.getLookAtWorldPosition(Fe),this.vrmLookAt.getLookAtWorldQuaternion(et),et.multiply(this.vrmLookAt.getFaceFrontQuaternion($r)),this._meshYaw.position.copy(Fe),this._meshYaw.quaternion.copy(et),this._meshPitch.position.copy(Fe),this._meshPitch.quaternion.copy(et),this._meshPitch.quaternion.multiply($r.setFromAxisAngle(Qo,e)),this._meshPitch.quaternion.multiply(qo);let{target:i,autoUpdate:r}=this.vrmLookAt;i!=null&&r&&(i.getWorldPosition(Jr).sub(Fe),this._lineTarget.geometry.tail.copy(Jr),this._lineTarget.geometry.update(),this._lineTarget.position.copy(Fe)),super.updateMatrixWorld(t)}},Ko=new x,Zo=new x;ni=new x(0,0,1),$o=new x,Jo=new x,es=new x,ts=new S,en=new S,ri=new S,ns=new S,tn=new Ne,Ci=class Ii{constructor(e,n){this.offsetFromHeadBone=new x,this.autoUpdate=!0,this.faceFront=new x(0,0,1),this.humanoid=e,this.applier=n,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new S)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new Ne)}getEuler(e){return e.set(B.DEG2RAD*this._pitch,B.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new Ii(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){let n=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(n.matrixWorld)}getLookAtWorldQuaternion(e){let n=this.humanoid.getRawBoneNode("head");return hn(n,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(ni)<.01)return e.copy(this._restHeadWorldQuaternion).invert();let[n,i]=rt(this.faceFront);return tn.set(0,.5*Math.PI+n,i,"YZX"),e.setFromEuler(tn).premultiply(ns.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(en),this.getFaceFrontQuaternion(ri),e.copy(ni).applyQuaternion(en).applyQuaternion(ri).applyEuler(this.getEuler(tn))}lookAt(e){let n=ts.copy(this._restHeadWorldQuaternion).multiply(Li(this.getLookAtWorldQuaternion(en))),i=this.getLookAtWorldPosition(Jo),r=es.copy(e).sub(i).applyQuaternion(n).normalize(),[o,s]=rt(this.faceFront),[u,a]=rt(r),c=ti(u-o),h=ti(s-a);this._yaw=B.RAD2DEG*c,this._pitch=B.RAD2DEG*h,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition($o)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};Ci.EULER_ORDER="YXZ";rs=Ci,is=new x(0,0,1),$=new S,Me=new S,j=new Ne(0,0,0,"YXZ"),it=class{constructor(t,e,n,i,r){this.humanoid=t,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=n,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=r,this.faceFront=new x(0,0,1),this._restQuatLeftEye=new S,this._restQuatRightEye=new S,this._restLeftEyeParentWorldQuat=new S,this._restRightEyeParentWorldQuat=new S;let o=this.humanoid.getRawBoneNode("leftEye"),s=this.humanoid.getRawBoneNode("rightEye");o&&(this._restQuatLeftEye.copy(o.quaternion),hn(o.parent,this._restLeftEyeParentWorldQuat)),s&&(this._restQuatRightEye.copy(s.quaternion),hn(s.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(t,e){let n=this.humanoid.getRawBoneNode("leftEye"),i=this.humanoid.getRawBoneNode("rightEye"),r=this.humanoid.getNormalizedBoneNode("leftEye"),o=this.humanoid.getNormalizedBoneNode("rightEye");n&&(e<0?j.x=-B.DEG2RAD*this.rangeMapVerticalDown.map(-e):j.x=B.DEG2RAD*this.rangeMapVerticalUp.map(e),t<0?j.y=-B.DEG2RAD*this.rangeMapHorizontalInner.map(-t):j.y=B.DEG2RAD*this.rangeMapHorizontalOuter.map(t),$.setFromEuler(j),this._getWorldFaceFrontQuat(Me),r.quaternion.copy(Me).multiply($).multiply(Me.invert()),$.copy(this._restLeftEyeParentWorldQuat),n.quaternion.copy(r.quaternion).multiply($).premultiply($.invert()).multiply(this._restQuatLeftEye)),i&&(e<0?j.x=-B.DEG2RAD*this.rangeMapVerticalDown.map(-e):j.x=B.DEG2RAD*this.rangeMapVerticalUp.map(e),t<0?j.y=-B.DEG2RAD*this.rangeMapHorizontalOuter.map(-t):j.y=B.DEG2RAD*this.rangeMapHorizontalInner.map(t),$.setFromEuler(j),this._getWorldFaceFrontQuat(Me),o.quaternion.copy(Me).multiply($).multiply(Me.invert()),$.copy(this._restRightEyeParentWorldQuat),i.quaternion.copy(o.quaternion).multiply($).premultiply($.invert()).multiply(this._restQuatRightEye))}lookAt(t){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=B.RAD2DEG*t.y,n=B.RAD2DEG*t.x;this.applyYawPitch(e,n)}_getWorldFaceFrontQuat(t){if(this.faceFront.distanceToSquared(is)<.01)return t.identity();let[e,n]=rt(this.faceFront);return j.set(0,.5*Math.PI+e,n,"YZX"),t.setFromEuler(j)}};it.type="bone";pn=class{constructor(t,e,n,i,r){this.expressions=t,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=n,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=r}applyYawPitch(t,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),t<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-t))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(t)))}lookAt(t){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=B.RAD2DEG*t.y,n=B.RAD2DEG*t.x;this.applyYawPitch(e,n)}};pn.type="expression";ii=class{constructor(t,e){this.inputMaxValue=t,this.outputScale=e}map(t){return this.outputScale*Ei(t/this.inputMaxValue)}},os=new Set(["1.0","1.0-beta"]),tt=.01,ss=class{get name(){return"VRMLookAtLoaderPlugin"}constructor(t,e){this.parser=t,this.helperRoot=e?.helperRoot}afterRoot(t){return b(this,null,function*(){let e=t.userData.vrmHumanoid;if(e===null)return;if(e===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");let n=t.userData.vrmExpressionManager;if(n!==null){if(n===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmExpressionManager is undefined. VRMExpressionLoaderPlugin have to be used first");t.userData.vrmLookAt=yield this._import(t,e,n)}})}_import(t,e,n){return b(this,null,function*(){if(e==null||n==null)return null;let i=yield this._v1Import(t,e,n);if(i)return i;let r=yield this._v0Import(t,e,n);return r||null})}_v1Import(t,e,n){return b(this,null,function*(){var i,r,o;let s=this.parser.json;if(!(((i=s.extensionsUsed)==null?void 0:i.indexOf("VRMC_vrm"))!==-1))return null;let a=(r=s.extensions)==null?void 0:r.VRMC_vrm;if(!a)return null;let c=a.specVersion;if(!os.has(c))return console.warn(`VRMLookAtLoaderPlugin: Unknown VRMC_vrm specVersion "${c}"`),null;let h=a.lookAt;if(!h)return null;let d=h.type==="expression"?1:10,p=this._v1ImportRangeMap(h.rangeMapHorizontalInner,d),f=this._v1ImportRangeMap(h.rangeMapHorizontalOuter,d),g=this._v1ImportRangeMap(h.rangeMapVerticalDown,d),m=this._v1ImportRangeMap(h.rangeMapVerticalUp,d),_;h.type==="expression"?_=new pn(n,p,f,g,m):_=new it(e,p,f,g,m);let T=this._importLookAt(e,_);return T.offsetFromHeadBone.fromArray((o=h.offsetFromHeadBone)!=null?o:[0,.06,0]),T})}_v1ImportRangeMap(t,e){var n,i;let r=(n=t?.inputMaxValue)!=null?n:90,o=(i=t?.outputScale)!=null?i:e;return r<tt&&(console.warn("VRMLookAtLoaderPlugin: inputMaxValue of a range map is too small. Consider reviewing the range map!"),r=tt),new ii(r,o)}_v0Import(t,e,n){return b(this,null,function*(){var i,r,o,s;let a=(i=this.parser.json.extensions)==null?void 0:i.VRM;if(!a)return null;let c=a.firstPerson;if(!c)return null;let h=c.lookAtTypeName==="BlendShape"?1:10,d=this._v0ImportDegreeMap(c.lookAtHorizontalInner,h),p=this._v0ImportDegreeMap(c.lookAtHorizontalOuter,h),f=this._v0ImportDegreeMap(c.lookAtVerticalDown,h),g=this._v0ImportDegreeMap(c.lookAtVerticalUp,h),m;c.lookAtTypeName==="BlendShape"?m=new pn(n,d,p,f,g):m=new it(e,d,p,f,g);let _=this._importLookAt(e,m);return c.firstPersonBoneOffset?_.offsetFromHeadBone.set((r=c.firstPersonBoneOffset.x)!=null?r:0,(o=c.firstPersonBoneOffset.y)!=null?o:.06,-((s=c.firstPersonBoneOffset.z)!=null?s:0)):_.offsetFromHeadBone.set(0,.06,0),_.faceFront.set(0,0,-1),m instanceof it&&m.faceFront.set(0,0,-1),_})}_v0ImportDegreeMap(t,e){var n,i;let r=t?.curve;JSON.stringify(r)!=="[0,0,0,1,1,1,1,0]"&&console.warn("Curves of LookAtDegreeMap defined in VRM 0.0 are not supported");let o=(n=t?.xRange)!=null?n:90,s=(i=t?.yRange)!=null?i:e;return o<tt&&(console.warn("VRMLookAtLoaderPlugin: xRange of a degree map is too small. Consider reviewing the degree map!"),o=tt),new ii(o,s)}_importLookAt(t,e){let n=new rs(t,e);if(this.helperRoot){let i=new Yo(n);this.helperRoot.add(i),i.renderOrder=this.helperRoot.renderOrder}return n}};ls=new Set(["1.0","1.0-beta"]),us=class{get name(){return"VRMMetaLoaderPlugin"}constructor(t,e){var n,i,r;this.parser=t,this.needThumbnailImage=(n=e?.needThumbnailImage)!=null?n:!1,this.acceptLicenseUrls=(i=e?.acceptLicenseUrls)!=null?i:["https://vrm.dev/licenses/1.0/"],this.acceptV0Meta=(r=e?.acceptV0Meta)!=null?r:!0}afterRoot(t){return b(this,null,function*(){t.userData.vrmMeta=yield this._import(t)})}_import(t){return b(this,null,function*(){let e=yield this._v1Import(t);if(e!=null)return e;let n=yield this._v0Import(t);return n??null})}_v1Import(t){return b(this,null,function*(){var e,n,i;let r=this.parser.json;if(!(((e=r.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;let s=(n=r.extensions)==null?void 0:n.VRMC_vrm;if(s==null)return null;let u=s.specVersion;if(!ls.has(u))return console.warn(`VRMMetaLoaderPlugin: Unknown VRMC_vrm specVersion "${u}"`),null;let a=s.meta;if(!a)return null;let c=a.licenseUrl;if(!new Set(this.acceptLicenseUrls).has(c))throw new Error(`VRMMetaLoaderPlugin: The license url "${c}" is not accepted`);let d;return this.needThumbnailImage&&a.thumbnailImage!=null&&(d=(i=yield this._extractGLTFImage(a.thumbnailImage))!=null?i:void 0),{metaVersion:"1",name:a.name,version:a.version,authors:a.authors,copyrightInformation:a.copyrightInformation,contactInformation:a.contactInformation,references:a.references,thirdPartyLicenses:a.thirdPartyLicenses,thumbnailImage:d,licenseUrl:a.licenseUrl,avatarPermission:a.avatarPermission,allowExcessivelyViolentUsage:a.allowExcessivelyViolentUsage,allowExcessivelySexualUsage:a.allowExcessivelySexualUsage,commercialUsage:a.commercialUsage,allowPoliticalOrReligiousUsage:a.allowPoliticalOrReligiousUsage,allowAntisocialOrHateUsage:a.allowAntisocialOrHateUsage,creditNotation:a.creditNotation,allowRedistribution:a.allowRedistribution,modification:a.modification,otherLicenseUrl:a.otherLicenseUrl}})}_v0Import(t){return b(this,null,function*(){var e;let i=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!i)return null;let r=i.meta;if(!r)return null;if(!this.acceptV0Meta)throw new Error("VRMMetaLoaderPlugin: Attempted to load VRM0.0 meta but acceptV0Meta is false");let o;return this.needThumbnailImage&&r.texture!=null&&r.texture!==-1&&(o=yield this.parser.getDependency("texture",r.texture)),{metaVersion:"0",allowedUserName:r.allowedUserName,author:r.author,commercialUssageName:r.commercialUssageName,contactInformation:r.contactInformation,licenseName:r.licenseName,otherLicenseUrl:r.otherLicenseUrl,otherPermissionUrl:r.otherPermissionUrl,reference:r.reference,sexualUssageName:r.sexualUssageName,texture:o??void 0,title:r.title,version:r.version,violentUssageName:r.violentUssageName}})}_extractGLTFImage(t){return b(this,null,function*(){var e;let i=(e=this.parser.json.images)==null?void 0:e[t];if(i==null)return console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${t}] of glTF as a thumbnail but the image doesn't exist`),null;let r=i.uri;if(i.bufferView!=null){let s=yield this.parser.getDependency("bufferView",i.bufferView),u=new Blob([s],{type:i.mimeType});r=URL.createObjectURL(u)}return r==null?(console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${t}] of glTF as a thumbnail but the image couldn't load properly`),null):yield new or().loadAsync(as(r,this.parser.options.path)).catch(s=>(console.error(s),console.warn("VRMMetaLoaderPlugin: Failed to load a thumbnail image"),null))})}},cs=class{constructor(t){this.scene=t.scene,this.meta=t.meta,this.humanoid=t.humanoid,this.expressionManager=t.expressionManager,this.firstPerson=t.firstPerson,this.lookAt=t.lookAt}update(t){this.humanoid.update(),this.lookAt&&this.lookAt.update(t),this.expressionManager&&this.expressionManager.update()}},ds=class extends cs{constructor(t){super(t),this.materials=t.materials,this.springBoneManager=t.springBoneManager,this.nodeConstraintManager=t.nodeConstraintManager}update(t){super.update(t),this.nodeConstraintManager&&this.nodeConstraintManager.update(),this.springBoneManager&&this.springBoneManager.update(t),this.materials&&this.materials.forEach(e=>{e.update&&e.update(t)})}},hs=Object.defineProperty,oi=Object.getOwnPropertySymbols,ps=Object.prototype.hasOwnProperty,fs=Object.prototype.propertyIsEnumerable,si=(t,e,n)=>e in t?hs(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n,ai=(t,e)=>{for(var n in e||(e={}))ps.call(e,n)&&si(t,n,e[n]);if(oi)for(var n of oi(e))fs.call(e,n)&&si(t,n,e[n]);return t},me=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),ms={"":3e3,srgb:3001};_s=class{get pending(){return Promise.all(this._pendings)}constructor(t,e){this._parser=t,this._materialParams=e,this._pendings=[]}assignPrimitive(t,e){e!=null&&(this._materialParams[t]=e)}assignColor(t,e,n){e!=null&&(this._materialParams[t]=new U().fromArray(e),n&&this._materialParams[t].convertSRGBToLinear())}assignTexture(t,e,n){return me(this,null,function*(){let i=me(this,null,function*(){e!=null&&(yield this._parser.assignTexture(this._materialParams,t,e),n&&gs(this._materialParams[t],"srgb"))});return this._pendings.push(i),i})}assignTextureByIndex(t,e,n){return me(this,null,function*(){return this.assignTexture(t,e!=null?{index:e}:void 0,n)})}},xs=`// #define PHONG

varying vec3 vViewPosition;

#ifndef FLAT_SHADED
  varying vec3 vNormal;
#endif

#include <common>

// #include <uv_pars_vertex>
#ifdef MTOON_USE_UV
  varying vec2 vUv;

  // COMPAT: pre-r151 uses a common uvTransform
  #if THREE_VRM_THREE_REVISION < 151
    uniform mat3 uvTransform;
  #endif
#endif

// #include <uv2_pars_vertex>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    attribute vec2 uv2;
    varying vec2 vUv2;
    uniform mat3 uv2Transform;
  #endif
#endif

// #include <displacementmap_pars_vertex>
// #include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
  uniform sampler2D outlineWidthMultiplyTexture;
  uniform mat3 outlineWidthMultiplyTextureUvTransform;
#endif

uniform float outlineWidthFactor;

void main() {

  // #include <uv_vertex>
  #ifdef MTOON_USE_UV
    // COMPAT: pre-r151 uses a common uvTransform
    #if THREE_VRM_THREE_REVISION >= 151
      vUv = uv;
    #else
      vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
    #endif
  #endif

  // #include <uv2_vertex>
  // COMAPT: pre-r151 uses uv2 for lightMap and aoMap
  #if THREE_VRM_THREE_REVISION < 151
    #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
      vUv2 = ( uv2Transform * vec3( uv2, 1 ) ).xy;
    #endif
  #endif

  #include <color_vertex>

  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>

  // we need this to compute the outline properly
  objectNormal = normalize( objectNormal );

  #include <defaultnormal_vertex>

  #ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED
    vNormal = normalize( transformedNormal );
  #endif

  #include <begin_vertex>

  #include <morphtarget_vertex>
  #include <skinning_vertex>
  // #include <displacementmap_vertex>
  #include <project_vertex>
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>

  vViewPosition = - mvPosition.xyz;

  float outlineTex = 1.0;

  #ifdef OUTLINE
    #ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
      vec2 outlineWidthMultiplyTextureUv = ( outlineWidthMultiplyTextureUvTransform * vec3( vUv, 1 ) ).xy;
      outlineTex = texture2D( outlineWidthMultiplyTexture, outlineWidthMultiplyTextureUv ).g;
    #endif

    #ifdef OUTLINE_WIDTH_WORLD
      float worldNormalLength = length( transformedNormal );
      vec3 outlineOffset = outlineWidthFactor * outlineTex * worldNormalLength * objectNormal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( outlineOffset + transformed, 1.0 );
    #endif

    #ifdef OUTLINE_WIDTH_SCREEN
      vec3 clipNormal = ( projectionMatrix * modelViewMatrix * vec4( objectNormal, 0.0 ) ).xyz;
      vec2 projectedNormal = normalize( clipNormal.xy );
      projectedNormal.x *= projectionMatrix[ 0 ].x / projectionMatrix[ 1 ].y;
      gl_Position.xy += 2.0 * outlineWidthFactor * outlineTex * projectedNormal.xy;
    #endif

    gl_Position.z += 1E-6 * gl_Position.w; // anti-artifact magic
  #endif

  #include <worldpos_vertex>
  // #include <envmap_vertex>
  #include <shadowmap_vertex>
  #include <fog_vertex>

}`,Ts=`// #define PHONG

uniform vec3 litFactor;

uniform float opacity;

uniform vec3 shadeColorFactor;
#ifdef USE_SHADEMULTIPLYTEXTURE
  uniform sampler2D shadeMultiplyTexture;
  uniform mat3 shadeMultiplyTextureUvTransform;
#endif

uniform float shadingShiftFactor;
uniform float shadingToonyFactor;

#ifdef USE_SHADINGSHIFTTEXTURE
  uniform sampler2D shadingShiftTexture;
  uniform mat3 shadingShiftTextureUvTransform;
  uniform float shadingShiftTextureScale;
#endif

uniform float giEqualizationFactor;

uniform vec3 parametricRimColorFactor;
#ifdef USE_RIMMULTIPLYTEXTURE
  uniform sampler2D rimMultiplyTexture;
  uniform mat3 rimMultiplyTextureUvTransform;
#endif
uniform float rimLightingMixFactor;
uniform float parametricRimFresnelPowerFactor;
uniform float parametricRimLiftFactor;

#ifdef USE_MATCAPTEXTURE
  uniform vec3 matcapFactor;
  uniform sampler2D matcapTexture;
  uniform mat3 matcapTextureUvTransform;
#endif

uniform vec3 emissive;
uniform float emissiveIntensity;

uniform vec3 outlineColorFactor;
uniform float outlineLightingMixFactor;

#ifdef USE_UVANIMATIONMASKTEXTURE
  uniform sampler2D uvAnimationMaskTexture;
  uniform mat3 uvAnimationMaskTextureUvTransform;
#endif

uniform float uvAnimationScrollXOffset;
uniform float uvAnimationScrollYOffset;
uniform float uvAnimationRotationPhase;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>

// #include <uv_pars_fragment>
#if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
  varying vec2 vUv;
#endif

// #include <uv2_pars_fragment>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    varying vec2 vUv2;
  #endif
#endif

#include <map_pars_fragment>

#ifdef USE_MAP
  uniform mat3 mapUvTransform;
#endif

// #include <alphamap_pars_fragment>

#include <alphatest_pars_fragment>

#include <aomap_pars_fragment>
// #include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>

#ifdef USE_EMISSIVEMAP
  uniform mat3 emissiveMapUvTransform;
#endif

// #include <envmap_common_pars_fragment>
// #include <envmap_pars_fragment>
// #include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>

// #include <bsdfs>
// COMPAT: pre-r151 doesn't have BRDF_Lambert in <common>
#if THREE_VRM_THREE_REVISION < 151
  vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
    return RECIPROCAL_PI * diffuseColor;
  }
#endif

#include <lights_pars_begin>

#include <normal_pars_fragment>

// #include <lights_phong_pars_fragment>
varying vec3 vViewPosition;

struct MToonMaterial {
  vec3 diffuseColor;
  vec3 shadeColor;
  float shadingShift;
};

float linearstep( float a, float b, float t ) {
  return clamp( ( t - a ) / ( b - a ), 0.0, 1.0 );
}

/**
 * Convert NdotL into toon shading factor using shadingShift and shadingToony
 */
float getShading(
  const in float dotNL,
  const in float shadow,
  const in float shadingShift
) {
  float shading = dotNL;
  shading = shading + shadingShift;
  shading = linearstep( -1.0 + shadingToonyFactor, 1.0 - shadingToonyFactor, shading );
  shading *= shadow;
  return shading;
}

/**
 * Mix diffuseColor and shadeColor using shading factor and light color
 */
vec3 getDiffuse(
  const in MToonMaterial material,
  const in float shading,
  in vec3 lightColor
) {
  #ifdef DEBUG_LITSHADERATE
    return vec3( BRDF_Lambert( shading * lightColor ) );
  #endif

  vec3 col = lightColor * BRDF_Lambert( mix( material.shadeColor, material.diffuseColor, shading ) );

  // The "comment out if you want to PBR absolutely" line
  #ifdef V0_COMPAT_SHADE
    col = min( col, material.diffuseColor );
  #endif

  return col;
}

// COMPAT: pre-r156 uses a struct GeometricContext
#if THREE_VRM_THREE_REVISION >= 157
  void RE_Direct_MToon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometryNormal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#else
  void RE_Direct_MToon( const in IncidentLight directLight, const in GeometricContext geometry, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometry.normal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in GeometricContext geometry, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#endif

#define RE_Direct RE_Direct_MToon
#define RE_IndirectDiffuse RE_IndirectDiffuse_MToon
#define Material_LightProbeLOD( material ) (0)

#include <shadowmap_pars_fragment>
// #include <bumpmap_pars_fragment>

// #include <normalmap_pars_fragment>
#ifdef USE_NORMALMAP

  uniform sampler2D normalMap;
  uniform mat3 normalMapUvTransform;
  uniform vec2 normalScale;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
#if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

  uniform mat3 normalMatrix;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( TANGENTSPACE_NORMALMAP ) )

  // Per-Pixel Tangent Space Normal Mapping
  // http://hacksoflife.blogspot.ch/2009/11/per-pixel-tangent-space-normal-mapping.html

  // three-vrm specific change: it requires \`uv\` as an input in order to support uv scrolls

  // Temporary compat against shader change @ Three.js r126, r151
  #if THREE_VRM_THREE_REVISION >= 151

    mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {

      vec3 q0 = dFdx( eye_pos.xyz );
      vec3 q1 = dFdy( eye_pos.xyz );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = surf_norm;

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );

      return mat3( T * scale, B * scale, N );

    }

  #else

    vec3 perturbNormal2Arb( vec2 uv, vec3 eye_pos, vec3 surf_norm, vec3 mapN, float faceDirection ) {

      vec3 q0 = vec3( dFdx( eye_pos.x ), dFdx( eye_pos.y ), dFdx( eye_pos.z ) );
      vec3 q1 = vec3( dFdy( eye_pos.x ), dFdy( eye_pos.y ), dFdy( eye_pos.z ) );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = normalize( surf_norm );

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      // three-vrm specific change: Workaround for the issue that happens when delta of uv = 0.0
      // TODO: Is this still required? Or shall I make a PR about it?
      if ( length( T ) == 0.0 || length( B ) == 0.0 ) {
        return surf_norm;
      }

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : faceDirection * inversesqrt( det );

      return normalize( T * ( mapN.x * scale ) + B * ( mapN.y * scale ) + N * mapN.z );

    }

  #endif

#endif

// #include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

// == post correction ==========================================================
void postCorrection() {
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}

// == main procedure ===========================================================
void main() {
  #include <clipping_planes_fragment>

  vec2 uv = vec2(0.5, 0.5);

  #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
    uv = vUv;

    float uvAnimMask = 1.0;
    #ifdef USE_UVANIMATIONMASKTEXTURE
      vec2 uvAnimationMaskTextureUv = ( uvAnimationMaskTextureUvTransform * vec3( uv, 1 ) ).xy;
      uvAnimMask = texture2D( uvAnimationMaskTexture, uvAnimationMaskTextureUv ).b;
    #endif

    float uvRotCos = cos( uvAnimationRotationPhase * uvAnimMask );
    float uvRotSin = sin( uvAnimationRotationPhase * uvAnimMask );
    uv = mat2( uvRotCos, -uvRotSin, uvRotSin, uvRotCos ) * ( uv - 0.5 ) + 0.5;
    uv = uv + vec2( uvAnimationScrollXOffset, uvAnimationScrollYOffset ) * uvAnimMask;
  #endif

  #ifdef DEBUG_UV
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
      gl_FragColor = vec4( uv, 0.0, 1.0 );
    #endif
    return;
  #endif

  vec4 diffuseColor = vec4( litFactor, opacity );
  ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
  vec3 totalEmissiveRadiance = emissive * emissiveIntensity;

  #include <logdepthbuf_fragment>

  // #include <map_fragment>
  #ifdef USE_MAP
    vec2 mapUv = ( mapUvTransform * vec3( uv, 1 ) ).xy;
    vec4 sampledDiffuseColor = texture2D( map, mapUv );
    #ifdef DECODE_VIDEO_TEXTURE
      sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
    #endif
    diffuseColor *= sampledDiffuseColor;
  #endif

  // #include <color_fragment>
  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    diffuseColor.rgb *= vColor;
  #endif

  // #include <alphamap_fragment>

  #include <alphatest_fragment>

  // #include <specularmap_fragment>

  // #include <normal_fragment_begin>
  float faceDirection = gl_FrontFacing ? 1.0 : -1.0;

  #ifdef FLAT_SHADED

    vec3 fdx = dFdx( vViewPosition );
    vec3 fdy = dFdy( vViewPosition );
    vec3 normal = normalize( cross( fdx, fdy ) );

  #else

    vec3 normal = normalize( vNormal );

    #ifdef DOUBLE_SIDED

      normal *= faceDirection;

    #endif

  #endif

  #ifdef USE_NORMALMAP

    vec2 normalMapUv = ( normalMapUvTransform * vec3( uv, 1 ) ).xy;

  #endif

  #ifdef USE_NORMALMAP_TANGENTSPACE

    #ifdef USE_TANGENT

      mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn = getTangentFrame( - vViewPosition, normal, normalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn[0] *= faceDirection;
      tbn[1] *= faceDirection;

    #endif

  #endif

  #ifdef USE_CLEARCOAT_NORMALMAP

    #ifdef USE_TANGENT

      mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn2[0] *= faceDirection;
      tbn2[1] *= faceDirection;

    #endif

  #endif

  // non perturbed normal for clearcoat among others

  vec3 nonPerturbedNormal = normal;

  #ifdef OUTLINE
    normal *= -1.0;
  #endif

  // #include <normal_fragment_maps>

  // COMPAT: pre-r151
  // USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
  #if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

    normal = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

    #ifdef FLIP_SIDED

      normal = - normal;

    #endif

    #ifdef DOUBLE_SIDED

      normal = normal * faceDirection;

    #endif

    normal = normalize( normalMatrix * normal );

  // COMPAT: pre-r151
  // USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
  #elif defined( USE_NORMALMAP_TANGENTSPACE ) || defined( TANGENTSPACE_NORMALMAP )

    vec3 mapN = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0;
    mapN.xy *= normalScale;

    // COMPAT: pre-r151
    #if THREE_VRM_THREE_REVISION >= 151 || defined( USE_TANGENT )

      normal = normalize( tbn * mapN );

    #else

      normal = perturbNormal2Arb( uv, -vViewPosition, normal, mapN, faceDirection );

    #endif

  #endif

  // #include <emissivemap_fragment>
  #ifdef USE_EMISSIVEMAP
    vec2 emissiveMapUv = ( emissiveMapUvTransform * vec3( uv, 1 ) ).xy;
    totalEmissiveRadiance *= texture2D( emissiveMap, emissiveMapUv ).rgb;
  #endif

  #ifdef DEBUG_NORMAL
    gl_FragColor = vec4( 0.5 + 0.5 * normal, 1.0 );
    return;
  #endif

  // -- MToon: lighting --------------------------------------------------------
  // accumulation
  // #include <lights_phong_fragment>
  MToonMaterial material;

  material.diffuseColor = diffuseColor.rgb;

  material.shadeColor = shadeColorFactor;
  #ifdef USE_SHADEMULTIPLYTEXTURE
    vec2 shadeMultiplyTextureUv = ( shadeMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadeColor *= texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ).rgb;
  #endif

  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    material.shadeColor.rgb *= vColor;
  #endif

  material.shadingShift = shadingShiftFactor;
  #ifdef USE_SHADINGSHIFTTEXTURE
    vec2 shadingShiftTextureUv = ( shadingShiftTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadingShift += texture2D( shadingShiftTexture, shadingShiftTextureUv ).r * shadingShiftTextureScale;
  #endif

  // #include <lights_fragment_begin>

  // MToon Specific changes:
  // Since we want to take shadows into account of shading instead of irradiance,
  // we had to modify the codes that multiplies the results of shadowmap into color of direct lights.

  // COMPAT: pre-r156 uses a struct GeometricContext
  #if THREE_VRM_THREE_REVISION >= 157
    vec3 geometryPosition = - vViewPosition;
    vec3 geometryNormal = normal;
    vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    vec3 geometryClearcoatNormal;

    #ifdef USE_CLEARCOAT

      geometryClearcoatNormal = clearcoatNormal;

    #endif
  #else
    GeometricContext geometry;

    geometry.position = - vViewPosition;
    geometry.normal = normal;
    geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    #ifdef USE_CLEARCOAT

      geometry.clearcoatNormal = clearcoatNormal;

    #endif
  #endif

  IncidentLight directLight;

  // since these variables will be used in unrolled loop, we have to define in prior
  float shadow;

  #if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

    PointLight pointLight;
    #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
    PointLightShadow pointLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

      pointLight = pointLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getPointLightInfo( pointLight, geometryPosition, directLight );
      #else
        getPointLightInfo( pointLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
      pointLightShadow = pointLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

    SpotLight spotLight;
    #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
    SpotLightShadow spotLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

      spotLight = spotLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getSpotLightInfo( spotLight, geometryPosition, directLight );
      #else
        getSpotLightInfo( spotLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
      spotLightShadow = spotLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

    DirectionalLight directionalLight;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow directionalLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

      directionalLight = directionalLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getDirectionalLightInfo( directionalLight, directLight );
      #else
        getDirectionalLightInfo( directionalLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
      directionalLightShadow = directionalLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  // #if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

  //   RectAreaLight rectAreaLight;

  //   #pragma unroll_loop_start
  //   for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

  //     rectAreaLight = rectAreaLights[ i ];
  //     RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );

  //   }
  //   #pragma unroll_loop_end

  // #endif

  #if defined( RE_IndirectDiffuse )

    vec3 iblIrradiance = vec3( 0.0 );

    vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

    // COMPAT: pre-r156 uses a struct GeometricContext
    // COMPAT: pre-r156 doesn't have a define USE_LIGHT_PROBES
    #if THREE_VRM_THREE_REVISION >= 157
      #if defined( USE_LIGHT_PROBES )
        irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
      #endif
    #else
      irradiance += getLightProbeIrradiance( lightProbe, geometry.normal );
    #endif

    #if ( NUM_HEMI_LIGHTS > 0 )

      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

        // COMPAT: pre-r156 uses a struct GeometricContext
        #if THREE_VRM_THREE_REVISION >= 157
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
        #else
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry.normal );
        #endif

      }
      #pragma unroll_loop_end

    #endif

  #endif

  // #if defined( RE_IndirectSpecular )

  //   vec3 radiance = vec3( 0.0 );
  //   vec3 clearcoatRadiance = vec3( 0.0 );

  // #endif

  #include <lights_fragment_maps>
  #include <lights_fragment_end>

  // modulation
  #include <aomap_fragment>

  vec3 col = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;

  #ifdef DEBUG_LITSHADERATE
    gl_FragColor = vec4( col, diffuseColor.a );
    postCorrection();
    return;
  #endif

  // -- MToon: rim lighting -----------------------------------------
  vec3 viewDir = normalize( vViewPosition );

  #ifndef PHYSICALLY_CORRECT_LIGHTS
    reflectedLight.directSpecular /= PI;
  #endif
  vec3 rimMix = mix( vec3( 1.0 ), reflectedLight.directSpecular, 1.0 );

  vec3 rim = parametricRimColorFactor * pow( saturate( 1.0 - dot( viewDir, normal ) + parametricRimLiftFactor ), parametricRimFresnelPowerFactor );

  #ifdef USE_MATCAPTEXTURE
    {
      vec3 x = normalize( vec3( viewDir.z, 0.0, -viewDir.x ) );
      vec3 y = cross( viewDir, x ); // guaranteed to be normalized
      vec2 sphereUv = 0.5 + 0.5 * vec2( dot( x, normal ), -dot( y, normal ) );
      sphereUv = ( matcapTextureUvTransform * vec3( sphereUv, 1 ) ).xy;
      vec3 matcap = texture2D( matcapTexture, sphereUv ).rgb;
      rim += matcapFactor * matcap;
    }
  #endif

  #ifdef USE_RIMMULTIPLYTEXTURE
    vec2 rimMultiplyTextureUv = ( rimMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    rim *= texture2D( rimMultiplyTexture, rimMultiplyTextureUv ).rgb;
  #endif

  col += rimMix * rim;

  // -- MToon: Emission --------------------------------------------------------
  col += totalEmissiveRadiance;

  // #include <envmap_fragment>

  // -- Almost done! -----------------------------------------------------------
  #if defined( OUTLINE )
    col = outlineColorFactor.rgb * mix( vec3( 1.0 ), col, outlineLightingMixFactor );
  #endif

  #ifdef OPAQUE
    diffuseColor.a = 1.0;
  #endif

  gl_FragColor = vec4( col, diffuseColor.a );
  postCorrection();
}
`,Es={None:"none",Normal:"normal",LitShadeRate:"litShadeRate",UV:"uv"},nn={None:"none",WorldCoordinates:"worldCoordinates",ScreenCoordinates:"screenCoordinates"},vs={3e3:"",3001:"srgb"};Rs=class extends Rr{constructor(t={}){var e;super({vertexShader:xs,fragmentShader:Ts}),this.uvAnimationScrollXSpeedFactor=0,this.uvAnimationScrollYSpeedFactor=0,this.uvAnimationRotationSpeedFactor=0,this.fog=!0,this.normalMapType=yr,this._ignoreVertexColor=!0,this._v0CompatShade=!1,this._debugMode=Es.None,this._outlineWidthMode=nn.None,this._isOutline=!1,t.transparentWithZWrite&&(t.depthWrite=!0),delete t.transparentWithZWrite,t.fog=!0,t.lights=!0,t.clipping=!0,this.uniforms=Lr.merge([ve.common,ve.normalmap,ve.emissivemap,ve.fog,ve.lights,{litFactor:{value:new U(1,1,1)},mapUvTransform:{value:new W},colorAlpha:{value:1},normalMapUvTransform:{value:new W},shadeColorFactor:{value:new U(0,0,0)},shadeMultiplyTexture:{value:null},shadeMultiplyTextureUvTransform:{value:new W},shadingShiftFactor:{value:0},shadingShiftTexture:{value:null},shadingShiftTextureUvTransform:{value:new W},shadingShiftTextureScale:{value:1},shadingToonyFactor:{value:.9},giEqualizationFactor:{value:.9},matcapFactor:{value:new U(1,1,1)},matcapTexture:{value:null},matcapTextureUvTransform:{value:new W},parametricRimColorFactor:{value:new U(0,0,0)},rimMultiplyTexture:{value:null},rimMultiplyTextureUvTransform:{value:new W},rimLightingMixFactor:{value:1},parametricRimFresnelPowerFactor:{value:5},parametricRimLiftFactor:{value:0},emissive:{value:new U(0,0,0)},emissiveIntensity:{value:1},emissiveMapUvTransform:{value:new W},outlineWidthMultiplyTexture:{value:null},outlineWidthMultiplyTextureUvTransform:{value:new W},outlineWidthFactor:{value:0},outlineColorFactor:{value:new U(0,0,0)},outlineLightingMixFactor:{value:1},uvAnimationMaskTexture:{value:null},uvAnimationMaskTextureUvTransform:{value:new W},uvAnimationScrollXOffset:{value:0},uvAnimationScrollYOffset:{value:0},uvAnimationRotationPhase:{value:0}},(e=t.uniforms)!=null?e:{}]),this.setValues(t),this._uploadUniformsWorkaround(),this.customProgramCacheKey=()=>[...Object.entries(this._generateDefines()).map(([n,i])=>`${n}:${i}`),this.matcapTexture?`matcapTextureColorSpace:${rn(this.matcapTexture)}`:"",this.shadeMultiplyTexture?`shadeMultiplyTextureColorSpace:${rn(this.shadeMultiplyTexture)}`:"",this.rimMultiplyTexture?`rimMultiplyTextureColorSpace:${rn(this.rimMultiplyTexture)}`:""].join(","),this.onBeforeCompile=n=>{let i=parseInt(ce,10),r=Object.entries(ai(ai({},this._generateDefines()),this.defines)).filter(([o,s])=>!!s).map(([o,s])=>`#define ${o} ${s}`).join(`
`)+`
`;n.vertexShader=r+n.vertexShader,n.fragmentShader=r+n.fragmentShader,i<154&&(n.fragmentShader=n.fragmentShader.replace("#include <colorspace_fragment>","#include <encodings_fragment>"))}}get color(){return this.uniforms.litFactor.value}set color(t){this.uniforms.litFactor.value=t}get map(){return this.uniforms.map.value}set map(t){this.uniforms.map.value=t}get normalMap(){return this.uniforms.normalMap.value}set normalMap(t){this.uniforms.normalMap.value=t}get normalScale(){return this.uniforms.normalScale.value}set normalScale(t){this.uniforms.normalScale.value=t}get emissive(){return this.uniforms.emissive.value}set emissive(t){this.uniforms.emissive.value=t}get emissiveIntensity(){return this.uniforms.emissiveIntensity.value}set emissiveIntensity(t){this.uniforms.emissiveIntensity.value=t}get emissiveMap(){return this.uniforms.emissiveMap.value}set emissiveMap(t){this.uniforms.emissiveMap.value=t}get shadeColorFactor(){return this.uniforms.shadeColorFactor.value}set shadeColorFactor(t){this.uniforms.shadeColorFactor.value=t}get shadeMultiplyTexture(){return this.uniforms.shadeMultiplyTexture.value}set shadeMultiplyTexture(t){this.uniforms.shadeMultiplyTexture.value=t}get shadingShiftFactor(){return this.uniforms.shadingShiftFactor.value}set shadingShiftFactor(t){this.uniforms.shadingShiftFactor.value=t}get shadingShiftTexture(){return this.uniforms.shadingShiftTexture.value}set shadingShiftTexture(t){this.uniforms.shadingShiftTexture.value=t}get shadingShiftTextureScale(){return this.uniforms.shadingShiftTextureScale.value}set shadingShiftTextureScale(t){this.uniforms.shadingShiftTextureScale.value=t}get shadingToonyFactor(){return this.uniforms.shadingToonyFactor.value}set shadingToonyFactor(t){this.uniforms.shadingToonyFactor.value=t}get giEqualizationFactor(){return this.uniforms.giEqualizationFactor.value}set giEqualizationFactor(t){this.uniforms.giEqualizationFactor.value=t}get matcapFactor(){return this.uniforms.matcapFactor.value}set matcapFactor(t){this.uniforms.matcapFactor.value=t}get matcapTexture(){return this.uniforms.matcapTexture.value}set matcapTexture(t){this.uniforms.matcapTexture.value=t}get parametricRimColorFactor(){return this.uniforms.parametricRimColorFactor.value}set parametricRimColorFactor(t){this.uniforms.parametricRimColorFactor.value=t}get rimMultiplyTexture(){return this.uniforms.rimMultiplyTexture.value}set rimMultiplyTexture(t){this.uniforms.rimMultiplyTexture.value=t}get rimLightingMixFactor(){return this.uniforms.rimLightingMixFactor.value}set rimLightingMixFactor(t){this.uniforms.rimLightingMixFactor.value=t}get parametricRimFresnelPowerFactor(){return this.uniforms.parametricRimFresnelPowerFactor.value}set parametricRimFresnelPowerFactor(t){this.uniforms.parametricRimFresnelPowerFactor.value=t}get parametricRimLiftFactor(){return this.uniforms.parametricRimLiftFactor.value}set parametricRimLiftFactor(t){this.uniforms.parametricRimLiftFactor.value=t}get outlineWidthMultiplyTexture(){return this.uniforms.outlineWidthMultiplyTexture.value}set outlineWidthMultiplyTexture(t){this.uniforms.outlineWidthMultiplyTexture.value=t}get outlineWidthFactor(){return this.uniforms.outlineWidthFactor.value}set outlineWidthFactor(t){this.uniforms.outlineWidthFactor.value=t}get outlineColorFactor(){return this.uniforms.outlineColorFactor.value}set outlineColorFactor(t){this.uniforms.outlineColorFactor.value=t}get outlineLightingMixFactor(){return this.uniforms.outlineLightingMixFactor.value}set outlineLightingMixFactor(t){this.uniforms.outlineLightingMixFactor.value=t}get uvAnimationMaskTexture(){return this.uniforms.uvAnimationMaskTexture.value}set uvAnimationMaskTexture(t){this.uniforms.uvAnimationMaskTexture.value=t}get uvAnimationScrollXOffset(){return this.uniforms.uvAnimationScrollXOffset.value}set uvAnimationScrollXOffset(t){this.uniforms.uvAnimationScrollXOffset.value=t}get uvAnimationScrollYOffset(){return this.uniforms.uvAnimationScrollYOffset.value}set uvAnimationScrollYOffset(t){this.uniforms.uvAnimationScrollYOffset.value=t}get uvAnimationRotationPhase(){return this.uniforms.uvAnimationRotationPhase.value}set uvAnimationRotationPhase(t){this.uniforms.uvAnimationRotationPhase.value=t}get ignoreVertexColor(){return this._ignoreVertexColor}set ignoreVertexColor(t){this._ignoreVertexColor=t,this.needsUpdate=!0}get v0CompatShade(){return this._v0CompatShade}set v0CompatShade(t){this._v0CompatShade=t,this.needsUpdate=!0}get debugMode(){return this._debugMode}set debugMode(t){this._debugMode=t,this.needsUpdate=!0}get outlineWidthMode(){return this._outlineWidthMode}set outlineWidthMode(t){this._outlineWidthMode=t,this.needsUpdate=!0}get isOutline(){return this._isOutline}set isOutline(t){this._isOutline=t,this.needsUpdate=!0}get isMToonMaterial(){return!0}update(t){this._uploadUniformsWorkaround(),this._updateUVAnimation(t)}copy(t){return super.copy(t),this.map=t.map,this.normalMap=t.normalMap,this.emissiveMap=t.emissiveMap,this.shadeMultiplyTexture=t.shadeMultiplyTexture,this.shadingShiftTexture=t.shadingShiftTexture,this.matcapTexture=t.matcapTexture,this.rimMultiplyTexture=t.rimMultiplyTexture,this.outlineWidthMultiplyTexture=t.outlineWidthMultiplyTexture,this.uvAnimationMaskTexture=t.uvAnimationMaskTexture,this.normalMapType=t.normalMapType,this.uvAnimationScrollXSpeedFactor=t.uvAnimationScrollXSpeedFactor,this.uvAnimationScrollYSpeedFactor=t.uvAnimationScrollYSpeedFactor,this.uvAnimationRotationSpeedFactor=t.uvAnimationRotationSpeedFactor,this.ignoreVertexColor=t.ignoreVertexColor,this.v0CompatShade=t.v0CompatShade,this.debugMode=t.debugMode,this.outlineWidthMode=t.outlineWidthMode,this.isOutline=t.isOutline,this.needsUpdate=!0,this}_updateUVAnimation(t){this.uniforms.uvAnimationScrollXOffset.value+=t*this.uvAnimationScrollXSpeedFactor,this.uniforms.uvAnimationScrollYOffset.value+=t*this.uvAnimationScrollYSpeedFactor,this.uniforms.uvAnimationRotationPhase.value+=t*this.uvAnimationRotationSpeedFactor,this.uniforms.alphaTest.value=this.alphaTest,this.uniformsNeedUpdate=!0}_uploadUniformsWorkaround(){this.uniforms.opacity.value=this.opacity,this._updateTextureMatrix(this.uniforms.map,this.uniforms.mapUvTransform),this._updateTextureMatrix(this.uniforms.normalMap,this.uniforms.normalMapUvTransform),this._updateTextureMatrix(this.uniforms.emissiveMap,this.uniforms.emissiveMapUvTransform),this._updateTextureMatrix(this.uniforms.shadeMultiplyTexture,this.uniforms.shadeMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.shadingShiftTexture,this.uniforms.shadingShiftTextureUvTransform),this._updateTextureMatrix(this.uniforms.matcapTexture,this.uniforms.matcapTextureUvTransform),this._updateTextureMatrix(this.uniforms.rimMultiplyTexture,this.uniforms.rimMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.outlineWidthMultiplyTexture,this.uniforms.outlineWidthMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.uvAnimationMaskTexture,this.uniforms.uvAnimationMaskTextureUvTransform),this.uniformsNeedUpdate=!0}_generateDefines(){let t=parseInt(ce,10),e=this.outlineWidthMultiplyTexture!==null,n=this.map!==null||this.normalMap!==null||this.emissiveMap!==null||this.shadeMultiplyTexture!==null||this.shadingShiftTexture!==null||this.rimMultiplyTexture!==null||this.uvAnimationMaskTexture!==null;return{THREE_VRM_THREE_REVISION:t,OUTLINE:this._isOutline,MTOON_USE_UV:e||n,MTOON_UVS_VERTEX_ONLY:e&&!n,V0_COMPAT_SHADE:this._v0CompatShade,USE_SHADEMULTIPLYTEXTURE:this.shadeMultiplyTexture!==null,USE_SHADINGSHIFTTEXTURE:this.shadingShiftTexture!==null,USE_MATCAPTEXTURE:this.matcapTexture!==null,USE_RIMMULTIPLYTEXTURE:this.rimMultiplyTexture!==null,USE_OUTLINEWIDTHMULTIPLYTEXTURE:this._isOutline&&this.outlineWidthMultiplyTexture!==null,USE_UVANIMATIONMASKTEXTURE:this.uvAnimationMaskTexture!==null,IGNORE_VERTEX_COLOR:this._ignoreVertexColor===!0,DEBUG_NORMAL:this._debugMode==="normal",DEBUG_LITSHADERATE:this._debugMode==="litShadeRate",DEBUG_UV:this._debugMode==="uv",OUTLINE_WIDTH_WORLD:this._isOutline&&this._outlineWidthMode===nn.WorldCoordinates,OUTLINE_WIDTH_SCREEN:this._isOutline&&this._outlineWidthMode===nn.ScreenCoordinates}}_updateTextureMatrix(t,e){t.value&&(t.value.matrixAutoUpdate&&t.value.updateMatrix(),e.value.copy(t.value.matrix))}},Ms=new Set(["1.0","1.0-beta"]),Hi=class ot{get name(){return ot.EXTENSION_NAME}constructor(e,n={}){var i,r,o,s;this.parser=e,this.materialType=(i=n.materialType)!=null?i:Rs,this.renderOrderOffset=(r=n.renderOrderOffset)!=null?r:0,this.v0CompatShade=(o=n.v0CompatShade)!=null?o:!1,this.debugMode=(s=n.debugMode)!=null?s:"none",this._mToonMaterialSet=new Set}beforeRoot(){return me(this,null,function*(){this._removeUnlitExtensionIfMToonExists()})}afterRoot(e){return me(this,null,function*(){e.userData.vrmMToonMaterials=Array.from(this._mToonMaterialSet)})}getMaterialType(e){return this._getMToonExtension(e)?this.materialType:null}extendMaterialParams(e,n){let i=this._getMToonExtension(e);return i?this._extendMaterialParams(i,n):null}loadMesh(e){return me(this,null,function*(){var n;let i=this.parser,o=(n=i.json.meshes)==null?void 0:n[e];if(o==null)throw new Error(`MToonMaterialLoaderPlugin: Attempt to use meshes[${e}] of glTF but the mesh doesn't exist`);let s=o.primitives,u=yield i.loadMesh(e);if(s.length===1){let a=u,c=s[0].material;c!=null&&this._setupPrimitive(a,c)}else{let a=u;for(let c=0;c<s.length;c++){let h=a.children[c],d=s[c].material;d!=null&&this._setupPrimitive(h,d)}}return u})}_removeUnlitExtensionIfMToonExists(){let i=this.parser.json.materials;i?.map((r,o)=>{var s;this._getMToonExtension(o)&&((s=r.extensions)!=null&&s.KHR_materials_unlit)&&delete r.extensions.KHR_materials_unlit})}_getMToonExtension(e){var n,i;let s=(n=this.parser.json.materials)==null?void 0:n[e];if(s==null){console.warn(`MToonMaterialLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let u=(i=s.extensions)==null?void 0:i[ot.EXTENSION_NAME];if(u==null)return;let a=u.specVersion;if(!Ms.has(a)){console.warn(`MToonMaterialLoaderPlugin: Unknown ${ot.EXTENSION_NAME} specVersion "${a}"`);return}return u}_extendMaterialParams(e,n){return me(this,null,function*(){var i;delete n.metalness,delete n.roughness;let r=new _s(this.parser,n);r.assignPrimitive("transparentWithZWrite",e.transparentWithZWrite),r.assignColor("shadeColorFactor",e.shadeColorFactor),r.assignTexture("shadeMultiplyTexture",e.shadeMultiplyTexture,!0),r.assignPrimitive("shadingShiftFactor",e.shadingShiftFactor),r.assignTexture("shadingShiftTexture",e.shadingShiftTexture,!0),r.assignPrimitive("shadingShiftTextureScale",(i=e.shadingShiftTexture)==null?void 0:i.scale),r.assignPrimitive("shadingToonyFactor",e.shadingToonyFactor),r.assignPrimitive("giEqualizationFactor",e.giEqualizationFactor),r.assignColor("matcapFactor",e.matcapFactor),r.assignTexture("matcapTexture",e.matcapTexture,!0),r.assignColor("parametricRimColorFactor",e.parametricRimColorFactor),r.assignTexture("rimMultiplyTexture",e.rimMultiplyTexture,!0),r.assignPrimitive("rimLightingMixFactor",e.rimLightingMixFactor),r.assignPrimitive("parametricRimFresnelPowerFactor",e.parametricRimFresnelPowerFactor),r.assignPrimitive("parametricRimLiftFactor",e.parametricRimLiftFactor),r.assignPrimitive("outlineWidthMode",e.outlineWidthMode),r.assignPrimitive("outlineWidthFactor",e.outlineWidthFactor),r.assignTexture("outlineWidthMultiplyTexture",e.outlineWidthMultiplyTexture,!1),r.assignColor("outlineColorFactor",e.outlineColorFactor),r.assignPrimitive("outlineLightingMixFactor",e.outlineLightingMixFactor),r.assignTexture("uvAnimationMaskTexture",e.uvAnimationMaskTexture,!1),r.assignPrimitive("uvAnimationScrollXSpeedFactor",e.uvAnimationScrollXSpeedFactor),r.assignPrimitive("uvAnimationScrollYSpeedFactor",e.uvAnimationScrollYSpeedFactor),r.assignPrimitive("uvAnimationRotationSpeedFactor",e.uvAnimationRotationSpeedFactor),r.assignPrimitive("v0CompatShade",this.v0CompatShade),r.assignPrimitive("debugMode",this.debugMode),yield r.pending})}_setupPrimitive(e,n){let i=this._getMToonExtension(n);if(i){let r=this._parseRenderOrder(i);e.renderOrder=r+this.renderOrderOffset,this._generateOutline(e),this._addToMaterialSet(e);return}}_shouldGenerateOutline(e){return typeof e.outlineWidthMode=="string"&&e.outlineWidthMode!=="none"&&typeof e.outlineWidthFactor=="number"&&e.outlineWidthFactor>0}_generateOutline(e){let n=e.material;if(!(n instanceof xe)||!this._shouldGenerateOutline(n))return;e.material=[n];let i=n.clone();i.name+=" (Outline)",i.isOutline=!0,i.side=Zn,e.material.push(i);let r=e.geometry,o=r.index?r.index.count:r.attributes.position.count/3;r.addGroup(0,o,0),r.addGroup(0,o,1)}_addToMaterialSet(e){let n=e.material,i=new Set;Array.isArray(n)?n.forEach(r=>i.add(r)):i.add(n);for(let r of i)this._mToonMaterialSet.add(r)}_parseRenderOrder(e){var n;return(e.transparentWithZWrite?0:19)+((n=e.renderQueueOffsetNumber)!=null?n:0)}};Hi.EXTENSION_NAME="VRMC_materials_mtoon";As=Hi,ys=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),Ni=class fn{get name(){return fn.EXTENSION_NAME}constructor(e){this.parser=e}extendMaterialParams(e,n){return ys(this,null,function*(){let i=this._getHDREmissiveMultiplierExtension(e);if(i==null)return;console.warn("VRMMaterialsHDREmissiveMultiplierLoaderPlugin: `VRMC_materials_hdr_emissiveMultiplier` is archived. Use `KHR_materials_emissive_strength` instead.");let r=i.emissiveMultiplier;n.emissiveIntensity=r})}_getHDREmissiveMultiplierExtension(e){var n,i;let s=(n=this.parser.json.materials)==null?void 0:n[e];if(s==null){console.warn(`VRMMaterialsHDREmissiveMultiplierLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let u=(i=s.extensions)==null?void 0:i[fn.EXTENSION_NAME];if(u!=null)return u}};Ni.EXTENSION_NAME="VRMC_materials_hdr_emissiveMultiplier";Ss=Ni,ws=Object.defineProperty,Ls=Object.defineProperties,Ps=Object.getOwnPropertyDescriptors,li=Object.getOwnPropertySymbols,bs=Object.prototype.hasOwnProperty,Cs=Object.prototype.propertyIsEnumerable,ui=(t,e,n)=>e in t?ws(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n,J=(t,e)=>{for(var n in e||(e={}))bs.call(e,n)&&ui(t,n,e[n]);if(li)for(var n of li(e))Cs.call(e,n)&&ui(t,n,e[n]);return t},ci=(t,e)=>Ls(t,Ps(e)),Is=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())});Hs=class{get name(){return"VRMMaterialsV0CompatPlugin"}constructor(t){var e;this.parser=t,this._renderQueueMapTransparent=new Map,this._renderQueueMapTransparentZWrite=new Map;let n=this.parser.json;n.extensionsUsed=(e=n.extensionsUsed)!=null?e:[],n.extensionsUsed.indexOf("KHR_texture_transform")===-1&&n.extensionsUsed.push("KHR_texture_transform")}beforeRoot(){return Is(this,null,function*(){var t;let e=this.parser.json,n=(t=e.extensions)==null?void 0:t.VRM,i=n?.materialProperties;i&&(this._populateRenderQueueMap(i),i.forEach((r,o)=>{var s,u;let a=(s=e.materials)==null?void 0:s[o];if(a==null){console.warn(`VRMMaterialsV0CompatPlugin: Attempt to use materials[${o}] of glTF but the material doesn't exist`);return}if(r.shader==="VRM/MToon"){let c=this._parseV0MToonProperties(r,a);e.materials[o]=c}else if((u=r.shader)!=null&&u.startsWith("VRM/Unlit")){let c=this._parseV0UnlitProperties(r,a);e.materials[o]=c}else r.shader==="VRM_USE_GLTFSHADER"||console.warn(`VRMMaterialsV0CompatPlugin: Unknown shader: ${r.shader}`)}))})}_parseV0MToonProperties(t,e){var n,i,r,o,s,u,a,c,h,d,p,f,g,m,_,T,v,R,E,M,A,y,C,I,H,O,V,re,be,Ce,ie,X,ge,Ie,k,xn,Tn,En,vn,Rn,Mn,An,yn,Sn,wn,Ln,Pn,bn,Cn,In,Hn,Nn,Bn,On,Un;let Dn=(i=(n=t.keywordMap)==null?void 0:n._ALPHABLEND_ON)!=null?i:!1,zi=((r=t.floatProperties)==null?void 0:r._ZWrite)===1&&Dn,ji=this._v0ParseRenderQueue(t),Fn=(s=(o=t.keywordMap)==null?void 0:o._ALPHATEST_ON)!=null?s:!1,Xi=Dn?"BLEND":Fn?"MASK":"OPAQUE",qi=Fn?(a=(u=t.floatProperties)==null?void 0:u._Cutoff)!=null?a:.5:void 0,Qi=((h=(c=t.floatProperties)==null?void 0:c._CullMode)!=null?h:2)===0,ue=this._portTextureTransform(t),Yi=((p=(d=t.vectorProperties)==null?void 0:d._Color)!=null?p:[1,1,1,1]).map((Qn,Eo)=>Eo===3?Qn:Ae(Qn)),Vn=(f=t.textureProperties)==null?void 0:f._MainTex,Ki=Vn!=null?{index:Vn,extensions:J({},ue)}:void 0,Zi=(m=(g=t.floatProperties)==null?void 0:g._BumpScale)!=null?m:1,Gn=(_=t.textureProperties)==null?void 0:_._BumpMap,$i=Gn!=null?{index:Gn,scale:Zi,extensions:J({},ue)}:void 0,Ji=((v=(T=t.vectorProperties)==null?void 0:T._EmissionColor)!=null?v:[0,0,0,1]).map(Ae),kn=(R=t.textureProperties)==null?void 0:R._EmissionMap,eo=kn!=null?{index:kn,extensions:J({},ue)}:void 0,to=((M=(E=t.vectorProperties)==null?void 0:E._ShadeColor)!=null?M:[.97,.81,.86,1]).map(Ae),Wn=(A=t.textureProperties)==null?void 0:A._ShadeTexture,no=Wn!=null?{index:Wn,extensions:J({},ue)}:void 0,We=(C=(y=t.floatProperties)==null?void 0:y._ShadeShift)!=null?C:0,ze=(H=(I=t.floatProperties)==null?void 0:I._ShadeToony)!=null?H:.9;ze=B.lerp(ze,1,.5+.5*We),We=-We-(1-ze);let zn=(V=(O=t.floatProperties)==null?void 0:O._IndirectLightIntensity)!=null?V:.1,ro=zn?1-zn:void 0,at=(re=t.textureProperties)==null?void 0:re._SphereAdd,io=at!=null?[1,1,1]:void 0,oo=at!=null?{index:at}:void 0,so=(Ce=(be=t.floatProperties)==null?void 0:be._RimLightingMix)!=null?Ce:0,jn=(ie=t.textureProperties)==null?void 0:ie._RimTexture,ao=jn!=null?{index:jn,extensions:J({},ue)}:void 0,lo=((ge=(X=t.vectorProperties)==null?void 0:X._RimColor)!=null?ge:[0,0,0,1]).map(Ae),uo=(k=(Ie=t.floatProperties)==null?void 0:Ie._RimFresnelPower)!=null?k:1,co=(Tn=(xn=t.floatProperties)==null?void 0:xn._RimLift)!=null?Tn:0,ho=["none","worldCoordinates","screenCoordinates"][(vn=(En=t.floatProperties)==null?void 0:En._OutlineWidthMode)!=null?vn:0],lt=(Mn=(Rn=t.floatProperties)==null?void 0:Rn._OutlineWidth)!=null?Mn:0;lt=.01*lt;let Xn=(An=t.textureProperties)==null?void 0:An._OutlineWidthTexture,po=Xn!=null?{index:Xn,extensions:J({},ue)}:void 0,fo=((Sn=(yn=t.vectorProperties)==null?void 0:yn._OutlineColor)!=null?Sn:[0,0,0]).map(Ae),mo=((Ln=(wn=t.floatProperties)==null?void 0:wn._OutlineColorMode)!=null?Ln:0)===1?(bn=(Pn=t.floatProperties)==null?void 0:Pn._OutlineLightingMix)!=null?bn:1:0,qn=(Cn=t.textureProperties)==null?void 0:Cn._UvAnimMaskTexture,go=qn!=null?{index:qn,extensions:J({},ue)}:void 0,_o=(Hn=(In=t.floatProperties)==null?void 0:In._UvAnimScrollX)!=null?Hn:0,je=(Bn=(Nn=t.floatProperties)==null?void 0:Nn._UvAnimScrollY)!=null?Bn:0;je!=null&&(je=-je);let xo=(Un=(On=t.floatProperties)==null?void 0:On._UvAnimRotation)!=null?Un:0,To={specVersion:"1.0",transparentWithZWrite:zi,renderQueueOffsetNumber:ji,shadeColorFactor:to,shadeMultiplyTexture:no,shadingShiftFactor:We,shadingToonyFactor:ze,giEqualizationFactor:ro,matcapFactor:io,matcapTexture:oo,rimLightingMixFactor:so,rimMultiplyTexture:ao,parametricRimColorFactor:lo,parametricRimFresnelPowerFactor:uo,parametricRimLiftFactor:co,outlineWidthMode:ho,outlineWidthFactor:lt,outlineWidthMultiplyTexture:po,outlineColorFactor:fo,outlineLightingMixFactor:mo,uvAnimationMaskTexture:go,uvAnimationScrollXSpeedFactor:_o,uvAnimationScrollYSpeedFactor:je,uvAnimationRotationSpeedFactor:xo};return ci(J({},e),{pbrMetallicRoughness:{baseColorFactor:Yi,baseColorTexture:Ki},normalTexture:$i,emissiveTexture:eo,emissiveFactor:Ji,alphaMode:Xi,alphaCutoff:qi,doubleSided:Qi,extensions:{VRMC_materials_mtoon:To}})}_parseV0UnlitProperties(t,e){var n,i,r,o,s;let u=t.shader==="VRM/UnlitTransparentZWrite",a=t.shader==="VRM/UnlitTransparent"||u,c=this._v0ParseRenderQueue(t),h=t.shader==="VRM/UnlitCutout",d=a?"BLEND":h?"MASK":"OPAQUE",p=h?(i=(n=t.floatProperties)==null?void 0:n._Cutoff)!=null?i:.5:void 0,f=this._portTextureTransform(t),g=((o=(r=t.vectorProperties)==null?void 0:r._Color)!=null?o:[1,1,1,1]).map(Ae),m=(s=t.textureProperties)==null?void 0:s._MainTex,_=m!=null?{index:m,extensions:J({},f)}:void 0,T={specVersion:"1.0",transparentWithZWrite:u,renderQueueOffsetNumber:c,shadeColorFactor:g,shadeMultiplyTexture:_};return ci(J({},e),{pbrMetallicRoughness:{baseColorFactor:g,baseColorTexture:_},alphaMode:d,alphaCutoff:p,extensions:{VRMC_materials_mtoon:T}})}_portTextureTransform(t){var e,n,i,r,o;let s=(e=t.vectorProperties)==null?void 0:e._MainTex;if(s==null)return{};let u=[(n=s?.[0])!=null?n:0,(i=s?.[1])!=null?i:0],a=[(r=s?.[2])!=null?r:1,(o=s?.[3])!=null?o:1];return u[1]=1-a[1]-u[1],{KHR_texture_transform:{offset:u,scale:a}}}_v0ParseRenderQueue(t){var e,n,i;let r=(n=(e=t.keywordMap)==null?void 0:e._ALPHABLEND_ON)!=null?n:!1,o=((i=t.floatProperties)==null?void 0:i._ZWrite)===1,s=0;if(r){let u=t.renderQueue;u!=null&&(o?s=this._renderQueueMapTransparentZWrite.get(u):s=this._renderQueueMapTransparent.get(u))}return s}_populateRenderQueueMap(t){let e=new Set,n=new Set;t.forEach(i=>{var r,o,s;let u=(o=(r=i.keywordMap)==null?void 0:r._ALPHABLEND_ON)!=null?o:!1,a=((s=i.floatProperties)==null?void 0:s._ZWrite)===1;if(u){let c=i.renderQueue;c!=null&&(a?n.add(c):e.add(c))}}),e.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${e.size} render queues for Transparent materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),n.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${n.size} render queues for TransparentZWrite materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),Array.from(e).sort().forEach((i,r)=>{let o=Math.min(Math.max(r-e.size+1,-9),0);this._renderQueueMapTransparent.set(i,o)}),Array.from(n).sort().forEach((i,r)=>{let o=Math.min(Math.max(r,0),9);this._renderQueueMapTransparentZWrite.set(i,o)})}},di=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),le=new x,on=class extends G{constructor(t){super(),this._attrPosition=new N(new Float32Array([0,0,0,0,0,0]),3),this._attrPosition.setUsage(nr);let e=new D;e.setAttribute("position",this._attrPosition);let n=new q({color:16711935,depthTest:!1,depthWrite:!1});this._line=new qe(e,n),this.add(this._line),this.constraint=t}updateMatrixWorld(t){le.setFromMatrixPosition(this.constraint.destination.matrixWorld),this._attrPosition.setXYZ(0,le.x,le.y,le.z),this.constraint.source&&le.setFromMatrixPosition(this.constraint.source.matrixWorld),this._attrPosition.setXYZ(1,le.x,le.y,le.z),this._attrPosition.needsUpdate=!0,super.updateMatrixWorld(t)}};Ns=new x,Bs=new x;gn=class{constructor(t,e){this.destination=t,this.source=e,this.weight=1}},Us=new x,Ds=new x,Fs=new x,Vs=new S,Gs=new S,ks=new S,Ws=class extends gn{get aimAxis(){return this._aimAxis}set aimAxis(t){this._aimAxis=t,this._v3AimAxis.set(t==="PositiveX"?1:t==="NegativeX"?-1:0,t==="PositiveY"?1:t==="NegativeY"?-1:0,t==="PositiveZ"?1:t==="NegativeZ"?-1:0)}get dependencies(){let t=new Set([this.source]);return this.destination.parent&&t.add(this.destination.parent),t}constructor(t,e){super(t,e),this._aimAxis="PositiveX",this._v3AimAxis=new x(1,0,0),this._dstRestQuat=new S}setInitState(){this._dstRestQuat.copy(this.destination.quaternion)}update(){this.destination.updateWorldMatrix(!0,!1),this.source.updateWorldMatrix(!0,!1);let t=Vs.identity(),e=Gs.identity();this.destination.parent&&(Os(this.destination.parent.matrixWorld,t),st(e.copy(t)));let n=Us.copy(this._v3AimAxis).applyQuaternion(this._dstRestQuat).applyQuaternion(t),i=hi(this.source.matrixWorld,Ds).sub(hi(this.destination.matrixWorld,Fs)).normalize(),r=ks.setFromUnitVectors(n,i).premultiply(e).multiply(t).multiply(this._dstRestQuat);this.destination.quaternion.copy(this._dstRestQuat).slerp(r,this.weight)}};js=class{constructor(){this._constraints=new Set,this._objectConstraintsMap=new Map}get constraints(){return this._constraints}addConstraint(t){this._constraints.add(t);let e=this._objectConstraintsMap.get(t.destination);e==null&&(e=new Set,this._objectConstraintsMap.set(t.destination,e)),e.add(t)}deleteConstraint(t){this._constraints.delete(t),this._objectConstraintsMap.get(t.destination).delete(t)}setInitState(){let t=new Set,e=new Set;for(let n of this._constraints)this._processConstraint(n,t,e,i=>i.setInitState())}update(){let t=new Set,e=new Set;for(let n of this._constraints)this._processConstraint(n,t,e,i=>i.update())}_processConstraint(t,e,n,i){if(n.has(t))return;if(e.has(t))throw new Error("VRMNodeConstraintManager: Circular dependency detected while updating constraints");e.add(t);let r=t.dependencies;for(let o of r)zs(o,s=>{let u=this._objectConstraintsMap.get(s);if(u)for(let a of u)this._processConstraint(a,e,n,i)});i(t),n.add(t)}},Xs=new S,qs=new S,Qs=class extends gn{get dependencies(){return new Set([this.source])}constructor(t,e){super(t,e),this._dstRestQuat=new S,this._invSrcRestQuat=new S}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),st(this._invSrcRestQuat.copy(this.source.quaternion))}update(){let t=Xs.copy(this._invSrcRestQuat).multiply(this.source.quaternion),e=qs.copy(this._dstRestQuat).multiply(t);this.destination.quaternion.copy(this._dstRestQuat).slerp(e,this.weight)}},Ys=new x,Ks=new S,Zs=new S,$s=class extends gn{get rollAxis(){return this._rollAxis}set rollAxis(t){this._rollAxis=t,this._v3RollAxis.set(t==="X"?1:0,t==="Y"?1:0,t==="Z"?1:0)}get dependencies(){return new Set([this.source])}constructor(t,e){super(t,e),this._rollAxis="X",this._v3RollAxis=new x(1,0,0),this._dstRestQuat=new S,this._invDstRestQuat=new S,this._invSrcRestQuatMulDstRestQuat=new S}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),st(this._invDstRestQuat.copy(this._dstRestQuat)),st(this._invSrcRestQuatMulDstRestQuat.copy(this.source.quaternion)).multiply(this._dstRestQuat)}update(){let t=Ks.copy(this._invDstRestQuat).multiply(this.source.quaternion).multiply(this._invSrcRestQuatMulDstRestQuat),e=Ys.copy(this._v3RollAxis).applyQuaternion(t),i=Zs.setFromUnitVectors(e,this._v3RollAxis).premultiply(this._dstRestQuat).multiply(t);this.destination.quaternion.copy(this._dstRestQuat).slerp(i,this.weight)}},Js=new Set(["1.0","1.0-beta"]),Bi=class ke{get name(){return ke.EXTENSION_NAME}constructor(e,n){this.parser=e,this.helperRoot=n?.helperRoot}afterRoot(e){return di(this,null,function*(){e.userData.vrmNodeConstraintManager=yield this._import(e)})}_import(e){return di(this,null,function*(){var n;let i=this.parser.json;if(!(((n=i.extensionsUsed)==null?void 0:n.indexOf(ke.EXTENSION_NAME))!==-1))return null;let o=new js,s=yield this.parser.getDependencies("node");return s.forEach((u,a)=>{var c;let h=i.nodes[a],d=(c=h?.extensions)==null?void 0:c[ke.EXTENSION_NAME];if(d==null)return;let p=d.specVersion;if(!Js.has(p)){console.warn(`VRMNodeConstraintLoaderPlugin: Unknown ${ke.EXTENSION_NAME} specVersion "${p}"`);return}let f=d.constraint;if(f.roll!=null){let g=this._importRollConstraint(u,s,f.roll);o.addConstraint(g)}else if(f.aim!=null){let g=this._importAimConstraint(u,s,f.aim);o.addConstraint(g)}else if(f.rotation!=null){let g=this._importRotationConstraint(u,s,f.rotation);o.addConstraint(g)}}),e.scene.updateMatrixWorld(),o.setInitState(),o})}_importRollConstraint(e,n,i){let{source:r,rollAxis:o,weight:s}=i,u=n[r],a=new $s(e,u);if(o!=null&&(a.rollAxis=o),s!=null&&(a.weight=s),this.helperRoot){let c=new on(a);this.helperRoot.add(c)}return a}_importAimConstraint(e,n,i){let{source:r,aimAxis:o,weight:s}=i,u=n[r],a=new Ws(e,u);if(o!=null&&(a.aimAxis=o),s!=null&&(a.weight=s),this.helperRoot){let c=new on(a);this.helperRoot.add(c)}return a}_importRotationConstraint(e,n,i){let{source:r,weight:o}=i,s=n[r],u=new Qs(e,s);if(o!=null&&(u.weight=o),this.helperRoot){let a=new on(u);this.helperRoot.add(a)}return u}};Bi.EXTENSION_NAME="VRMC_node_constraint";ea=Bi,nt=(t,e,n)=>new Promise((i,r)=>{var o=a=>{try{u(n.next(a))}catch(c){r(c)}},s=a=>{try{u(n.throw(a))}catch(c){r(c)}},u=a=>a.done?i(a.value):Promise.resolve(a.value).then(o,s);u((n=n.apply(t,e)).next())}),_n=class{},sn=new x,fe=new x,Oi=class extends _n{get type(){return"capsule"}constructor(t){var e,n,i,r;super(),this.offset=(e=t?.offset)!=null?e:new x(0,0,0),this.tail=(n=t?.tail)!=null?n:new x(0,0,0),this.radius=(i=t?.radius)!=null?i:0,this.inside=(r=t?.inside)!=null?r:!1}calculateCollision(t,e,n,i){sn.copy(this.offset).applyMatrix4(t),fe.copy(this.tail).applyMatrix4(t),fe.sub(sn);let r=fe.lengthSq();i.copy(e).sub(sn);let o=fe.dot(i);o<=0||(r<=o||fe.multiplyScalar(o/r),i.sub(fe));let s=this.inside?this.radius-n-i.length():i.length()-n-this.radius;return i.normalize(),this.inside&&i.negate(),s}},an=new x,pi=new W,Ui=class extends _n{get type(){return"plane"}constructor(t){var e,n;super(),this.offset=(e=t?.offset)!=null?e:new x(0,0,0),this.normal=(n=t?.normal)!=null?n:new x(0,0,1)}calculateCollision(t,e,n,i){i.copy(this.offset).applyMatrix4(t),i.negate().add(e),pi.getNormalMatrix(t),an.copy(this.normal).applyNormalMatrix(pi).normalize();let r=i.dot(an)-n;return i.copy(an),r}},Di=class extends _n{get type(){return"sphere"}constructor(t){var e,n,i;super(),this.offset=(e=t?.offset)!=null?e:new x(0,0,0),this.radius=(n=t?.radius)!=null?n:0,this.inside=(i=t?.inside)!=null?i:!1}calculateCollision(t,e,n,i){i.copy(this.offset).applyMatrix4(t),i.negate().add(e);let r=this.inside?this.radius-n-i.length():i.length()-n-this.radius;return i.normalize(),this.inside&&i.negate(),r}},ee=new x,ta=class extends D{constructor(t){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new x,this._currentTail=new x,this._shape=t,this._attrPos=new N(new Float32Array(396),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(264),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,t=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),t=!0);let n=ee.copy(this._shape.tail).divideScalar(this.worldScale);this._currentTail.distanceToSquared(n)>1e-10&&(this._currentTail.copy(n),t=!0),t&&this._buildPosition()}_buildPosition(){ee.copy(this._currentTail).sub(this._currentOffset);let t=ee.length()/this._currentRadius;for(let i=0;i<=16;i++){let r=i/16*Math.PI;this._attrPos.setXYZ(i,-Math.sin(r),-Math.cos(r),0),this._attrPos.setXYZ(17+i,t+Math.sin(r),Math.cos(r),0),this._attrPos.setXYZ(34+i,-Math.sin(r),0,-Math.cos(r)),this._attrPos.setXYZ(51+i,t+Math.sin(r),0,Math.cos(r))}for(let i=0;i<32;i++){let r=i/16*Math.PI;this._attrPos.setXYZ(68+i,0,Math.sin(r),Math.cos(r)),this._attrPos.setXYZ(100+i,t,Math.sin(r),Math.cos(r))}let e=Math.atan2(ee.y,Math.sqrt(ee.x*ee.x+ee.z*ee.z)),n=-Math.atan2(ee.z,ee.x);this.rotateZ(e),this.rotateY(n),this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let t=0;t<34;t++){let e=(t+1)%34;this._attrIndex.setXY(t*2,t,e),this._attrIndex.setXY(68+t*2,34+t,34+e)}for(let t=0;t<32;t++){let e=(t+1)%32;this._attrIndex.setXY(136+t*2,68+t,68+e),this._attrIndex.setXY(200+t*2,100+t,100+e)}this._attrIndex.needsUpdate=!0}},na=class extends D{constructor(t){super(),this.worldScale=1,this._currentOffset=new x,this._currentNormal=new x,this._shape=t,this._attrPos=new N(new Float32Array(6*3),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(10),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1;this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),t=!0),this._currentNormal.equals(this._shape.normal)||(this._currentNormal.copy(this._shape.normal),t=!0),t&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,-.5,-.5,0),this._attrPos.setXYZ(1,.5,-.5,0),this._attrPos.setXYZ(2,.5,.5,0),this._attrPos.setXYZ(3,-.5,.5,0),this._attrPos.setXYZ(4,0,0,0),this._attrPos.setXYZ(5,0,0,.25),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this.lookAt(this._currentNormal),this._attrPos.needsUpdate=!0}_buildIndex(){this._attrIndex.setXY(0,0,1),this._attrIndex.setXY(2,1,2),this._attrIndex.setXY(4,2,3),this._attrIndex.setXY(6,3,0),this._attrIndex.setXY(8,4,5),this._attrIndex.needsUpdate=!0}},ra=class extends D{constructor(t){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new x,this._shape=t,this._attrPos=new N(new Float32Array(32*3*3),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(64*3),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,t=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),t=!0),t&&this._buildPosition()}_buildPosition(){for(let t=0;t<32;t++){let e=t/16*Math.PI;this._attrPos.setXYZ(t,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+t,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+t,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let t=0;t<32;t++){let e=(t+1)%32;this._attrIndex.setXY(t*2,t,e),this._attrIndex.setXY(64+t*2,32+t,32+e),this._attrIndex.setXY(128+t*2,64+t,64+e)}this._attrIndex.needsUpdate=!0}},ia=new x,ln=class extends G{constructor(t){if(super(),this.matrixAutoUpdate=!1,this.collider=t,this.collider.shape instanceof Di)this._geometry=new ra(this.collider.shape);else if(this.collider.shape instanceof Oi)this._geometry=new ta(this.collider.shape);else if(this.collider.shape instanceof Ui)this._geometry=new na(this.collider.shape);else throw new Error("VRMSpringBoneColliderHelper: Unknown collider shape type detected");let e=new q({color:16711935,depthTest:!1,depthWrite:!1});this._line=new oe(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(t){this.collider.updateWorldMatrix(!0,!1),this.matrix.copy(this.collider.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=ia.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(t)}},oa=class extends D{constructor(t){super(),this.worldScale=1,this._currentRadius=0,this._currentTail=new x,this._springBone=t,this._attrPos=new N(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new N(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let t=!1,e=this._springBone.settings.hitRadius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,t=!0),this._currentTail.equals(this._springBone.initialLocalChildPosition)||(this._currentTail.copy(this._springBone.initialLocalChildPosition),t=!0),t&&this._buildPosition()}_buildPosition(){for(let t=0;t<32;t++){let e=t/16*Math.PI;this._attrPos.setXYZ(t,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+t,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+t,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let t=0;t<32;t++){let e=(t+1)%32;this._attrIndex.setXY(t*2,t,e),this._attrIndex.setXY(64+t*2,32+t,32+e),this._attrIndex.setXY(128+t*2,64+t,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},sa=new x,aa=class extends G{constructor(t){super(),this.matrixAutoUpdate=!1,this.springBone=t,this._geometry=new oa(this.springBone);let e=new q({color:16776960,depthTest:!1,depthWrite:!1});this._line=new oe(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(t){this.springBone.bone.updateWorldMatrix(!0,!1),this.matrix.copy(this.springBone.bone.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=sa.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(t)}},un=class extends K{constructor(t){super(),this.shape=t}},la=new F;ua=class{constructor(t){this._inverseCache=new F,this._shouldUpdateInverse=!0,this.matrix=t;let e={set:(n,i,r)=>(this._shouldUpdateInverse=!0,n[i]=r,!0)};this._originalElements=t.elements,t.elements=new Proxy(t.elements,e)}get inverse(){return this._shouldUpdateInverse&&(Fi(this._inverseCache.copy(this.matrix)),this._shouldUpdateInverse=!1),this._inverseCache}revert(){this.matrix.elements=this._originalElements}},ca=new F,ne=new x,Ve=new x,da=new x,ye=new x,fi=new x,Ge=new x,mi=new S,Se=new F,ha=new F,pa=class{constructor(t,e,n={},i=[]){this._currentTail=new x,this._prevTail=new x,this._boneAxis=new x,this._worldSpaceBoneLength=0,this._center=null,this._initialLocalMatrix=new F,this._initialLocalRotation=new S,this._initialLocalChildPosition=new x;var r,o,s,u,a,c;this.bone=t,this.bone.matrixAutoUpdate=!1,this.child=e,this.settings={hitRadius:(r=n.hitRadius)!=null?r:0,stiffness:(o=n.stiffness)!=null?o:1,gravityPower:(s=n.gravityPower)!=null?s:0,gravityDir:(a=(u=n.gravityDir)==null?void 0:u.clone())!=null?a:new x(0,-1,0),dragForce:(c=n.dragForce)!=null?c:.4},this.colliderGroups=i}get center(){return this._center}set center(t){var e;(e=this._center)!=null&&e.userData.inverseCacheProxy&&(this._center.userData.inverseCacheProxy.revert(),delete this._center.userData.inverseCacheProxy),this._center=t,this._center&&(this._center.userData.inverseCacheProxy||(this._center.userData.inverseCacheProxy=new ua(this._center.matrixWorld)))}get initialLocalChildPosition(){return this._initialLocalChildPosition}get _parentMatrixWorld(){return this.bone.parent?this.bone.parent.matrixWorld:ca}setInitState(){this._initialLocalMatrix.copy(this.bone.matrix),this._initialLocalRotation.copy(this.bone.quaternion),this.child?this._initialLocalChildPosition.copy(this.child.position):this._initialLocalChildPosition.copy(this.bone.position).normalize().multiplyScalar(.07);let t=this._getMatrixWorldToCenter(Se);this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(t),this._prevTail.copy(this._currentTail),this._boneAxis.copy(this._initialLocalChildPosition).normalize()}reset(){this.bone.quaternion.copy(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix);let t=this._getMatrixWorldToCenter(Se);this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(t),this._prevTail.copy(this._currentTail)}update(t){if(t<=0)return;this._calcWorldSpaceBoneLength(),ye.setFromMatrixPosition(this.bone.matrixWorld);let e=this._getMatrixWorldToCenter(Se);fi.copy(ye).applyMatrix4(e);let n=mi.setFromRotationMatrix(e),i=ha.copy(e).multiply(this._parentMatrixWorld),r=Ve.copy(this._boneAxis).applyMatrix4(this._initialLocalMatrix).applyMatrix4(i).sub(fi).normalize(),o=da.copy(this.settings.gravityDir).applyQuaternion(n).normalize(),s=this._getMatrixCenterToWorld(Se);Ge.copy(this._currentTail).add(ne.copy(this._currentTail).sub(this._prevTail).multiplyScalar(1-this.settings.dragForce)).add(ne.copy(r).multiplyScalar(this.settings.stiffness*t)).add(ne.copy(o).multiplyScalar(this.settings.gravityPower*t)).applyMatrix4(s),Ge.sub(ye).normalize().multiplyScalar(this._worldSpaceBoneLength).add(ye),this._collision(Ge),e=this._getMatrixWorldToCenter(Se),this._prevTail.copy(this._currentTail),this._currentTail.copy(ne.copy(Ge).applyMatrix4(e));let u=Fi(Se.copy(this._parentMatrixWorld).multiply(this._initialLocalMatrix)),a=mi.setFromUnitVectors(this._boneAxis,ne.copy(Ge).applyMatrix4(u).normalize());this.bone.quaternion.copy(this._initialLocalRotation).multiply(a),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix)}_collision(t){this.colliderGroups.forEach(e=>{e.colliders.forEach(n=>{let i=n.shape.calculateCollision(n.matrixWorld,t,this.settings.hitRadius,ne);i<0&&(t.add(ne.multiplyScalar(-i)),t.sub(ye).normalize().multiplyScalar(this._worldSpaceBoneLength).add(ye))})})}_calcWorldSpaceBoneLength(){ne.setFromMatrixPosition(this.bone.matrixWorld),this.child?Ve.setFromMatrixPosition(this.child.matrixWorld):(Ve.copy(this._initialLocalChildPosition),Ve.applyMatrix4(this.bone.matrixWorld)),this._worldSpaceBoneLength=ne.sub(Ve).length()}_getMatrixCenterToWorld(t){return this._center?t.copy(this._center.matrixWorld):t.identity(),t}_getMatrixWorldToCenter(t){return this._center?t.copy(this._center.userData.inverseCacheProxy.inverse):t.identity(),t}};gi=class{constructor(){this._joints=new Set,this._objectSpringBonesMap=new Map}get joints(){return this._joints}get springBones(){return console.warn("VRMSpringBoneManager: springBones is deprecated. use joints instead."),this._joints}get colliderGroups(){let t=new Set;return this._joints.forEach(e=>{e.colliderGroups.forEach(n=>{t.add(n)})}),Array.from(t)}get colliders(){let t=new Set;return this.colliderGroups.forEach(e=>{e.colliders.forEach(n=>{t.add(n)})}),Array.from(t)}addJoint(t){this._joints.add(t);let e=this._objectSpringBonesMap.get(t.bone);e==null&&(e=new Set,this._objectSpringBonesMap.set(t.bone,e)),e.add(t)}addSpringBone(t){console.warn("VRMSpringBoneManager: addSpringBone() is deprecated. use addJoint() instead."),this.addJoint(t)}deleteJoint(t){this._joints.delete(t),this._objectSpringBonesMap.get(t.bone).delete(t)}deleteSpringBone(t){console.warn("VRMSpringBoneManager: deleteSpringBone() is deprecated. use deleteJoint() instead."),this.deleteJoint(t)}setInitState(){let t=new Set,e=new Set,n=new Set;for(let i of this._joints)this._processSpringBone(i,t,e,n,r=>r.setInitState())}reset(){let t=new Set,e=new Set,n=new Set;for(let i of this._joints)this._processSpringBone(i,t,e,n,r=>r.reset())}update(t){let e=new Set,n=new Set,i=new Set;for(let r of this._joints)this._processSpringBone(r,e,n,i,o=>o.update(t)),Vi(r.bone,o=>{var s,u;return((u=(s=this._objectSpringBonesMap.get(o))==null?void 0:s.size)!=null?u:0)>0?!0:(o.updateWorldMatrix(!1,!1),!1)})}_processSpringBone(t,e,n,i,r){if(n.has(t))return;if(e.has(t))throw new Error("VRMSpringBoneManager: Circular dependency detected while updating springbones");e.add(t);let o=this._getDependencies(t);for(let s of o)fa(s,u=>{let a=this._objectSpringBonesMap.get(u);if(a)for(let c of a)this._processSpringBone(c,e,n,i,r);else i.has(u)||(u.updateWorldMatrix(!1,!1),i.add(u))});t.bone.updateMatrix(),t.bone.updateWorldMatrix(!1,!1),r(t),i.add(t.bone),n.add(t)}_getDependencies(t){let e=new Set,n=t.bone.parent;return n&&e.add(n),t.colliderGroups.forEach(i=>{i.colliders.forEach(r=>{e.add(r)})}),e}},_i="VRMC_springBone_extended_collider",ma=new Set(["1.0","1.0-beta"]),ga=new Set(["1.0"]),Gi=class Le{get name(){return Le.EXTENSION_NAME}constructor(e,n){var i;this.parser=e,this.jointHelperRoot=n?.jointHelperRoot,this.colliderHelperRoot=n?.colliderHelperRoot,this.useExtendedColliders=(i=n?.useExtendedColliders)!=null?i:!0}afterRoot(e){return nt(this,null,function*(){e.userData.vrmSpringBoneManager=yield this._import(e)})}_import(e){return nt(this,null,function*(){let n=yield this._v1Import(e);if(n!=null)return n;let i=yield this._v0Import(e);return i??null})}_v1Import(e){return nt(this,null,function*(){var n,i,r,o,s;let u=e.parser.json;if(!(((n=u.extensionsUsed)==null?void 0:n.indexOf(Le.EXTENSION_NAME))!==-1))return null;let c=new gi,h=yield e.parser.getDependencies("node"),d=(i=u.extensions)==null?void 0:i[Le.EXTENSION_NAME];if(!d)return null;let p=d.specVersion;if(!ma.has(p))return console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${Le.EXTENSION_NAME} specVersion "${p}"`),null;let f=(r=d.colliders)==null?void 0:r.map((m,_)=>{var T,v,R,E,M,A,y,C,I,H,O,V,re,be,Ce;let ie=h[m.node],X=m.shape,ge=(T=m.extensions)==null?void 0:T[_i];if(this.useExtendedColliders&&ge!=null){let Ie=ge.specVersion;if(!ga.has(Ie))console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${_i} specVersion "${Ie}". Fallbacking to the ${Le.EXTENSION_NAME} definition`);else{let k=ge.shape;if(k.sphere)return this._importSphereCollider(ie,{offset:new x().fromArray((v=k.sphere.offset)!=null?v:[0,0,0]),radius:(R=k.sphere.radius)!=null?R:0,inside:(E=k.sphere.inside)!=null?E:!1});if(k.capsule)return this._importCapsuleCollider(ie,{offset:new x().fromArray((M=k.capsule.offset)!=null?M:[0,0,0]),radius:(A=k.capsule.radius)!=null?A:0,tail:new x().fromArray((y=k.capsule.tail)!=null?y:[0,0,0]),inside:(C=k.capsule.inside)!=null?C:!1});if(k.plane)return this._importPlaneCollider(ie,{offset:new x().fromArray((I=k.plane.offset)!=null?I:[0,0,0]),normal:new x().fromArray((H=k.plane.normal)!=null?H:[0,0,1])})}}if(X.sphere)return this._importSphereCollider(ie,{offset:new x().fromArray((O=X.sphere.offset)!=null?O:[0,0,0]),radius:(V=X.sphere.radius)!=null?V:0,inside:!1});if(X.capsule)return this._importCapsuleCollider(ie,{offset:new x().fromArray((re=X.capsule.offset)!=null?re:[0,0,0]),radius:(be=X.capsule.radius)!=null?be:0,tail:new x().fromArray((Ce=X.capsule.tail)!=null?Ce:[0,0,0]),inside:!1});throw new Error(`VRMSpringBoneLoaderPlugin: The collider #${_} has no valid shape`)}),g=(o=d.colliderGroups)==null?void 0:o.map((m,_)=>{var T;return{colliders:((T=m.colliders)!=null?T:[]).map(R=>{let E=f?.[R];if(E==null)throw new Error(`VRMSpringBoneLoaderPlugin: The colliderGroup #${_} attempted to use a collider #${R} but not found`);return E}),name:m.name}});return(s=d.springs)==null||s.forEach((m,_)=>{var T;let v=m.joints,R=(T=m.colliderGroups)==null?void 0:T.map(A=>{let y=g?.[A];if(y==null)throw new Error(`VRMSpringBoneLoaderPlugin: The spring #${_} attempted to use a colliderGroup ${A} but not found`);return y}),E=m.center!=null?h[m.center]:void 0,M;v.forEach(A=>{if(M){let y=M.node,C=h[y],I=A.node,H=h[I],O={hitRadius:M.hitRadius,dragForce:M.dragForce,gravityPower:M.gravityPower,stiffness:M.stiffness,gravityDir:M.gravityDir!=null?new x().fromArray(M.gravityDir):void 0},V=this._importJoint(C,H,O,R);E&&(V.center=E),c.addJoint(V)}M=A})}),c.setInitState(),c})}_v0Import(e){return nt(this,null,function*(){var n,i,r;let o=e.parser.json;if(!(((n=o.extensionsUsed)==null?void 0:n.indexOf("VRM"))!==-1))return null;let u=(i=o.extensions)==null?void 0:i.VRM,a=u?.secondaryAnimation;if(!a)return null;let c=a?.boneGroups;if(!c)return null;let h=new gi,d=yield e.parser.getDependencies("node"),p=(r=a.colliderGroups)==null?void 0:r.map(f=>{var g;let m=d[f.node];return{colliders:((g=f.colliders)!=null?g:[]).map((T,v)=>{var R,E,M;let A=new x(0,0,0);return T.offset&&A.set((R=T.offset.x)!=null?R:0,(E=T.offset.y)!=null?E:0,T.offset.z?-T.offset.z:0),this._importSphereCollider(m,{offset:A,radius:(M=T.radius)!=null?M:0,inside:!1})})}});return c?.forEach((f,g)=>{let m=f.bones;m&&m.forEach(_=>{var T,v,R,E;let M=d[_],A=new x;f.gravityDir?A.set((T=f.gravityDir.x)!=null?T:0,(v=f.gravityDir.y)!=null?v:0,(R=f.gravityDir.z)!=null?R:0):A.set(0,-1,0);let y=f.center!=null?d[f.center]:void 0,C={hitRadius:f.hitRadius,dragForce:f.dragForce,gravityPower:f.gravityPower,stiffness:f.stiffiness,gravityDir:A},I=(E=f.colliderGroups)==null?void 0:E.map(H=>{let O=p?.[H];if(O==null)throw new Error(`VRMSpringBoneLoaderPlugin: The spring #${g} attempted to use a colliderGroup ${H} but not found`);return O});M.traverse(H=>{var O;let V=(O=H.children[0])!=null?O:null,re=this._importJoint(H,V,C,I);y&&(re.center=y),h.addJoint(re)})})}),e.scene.updateMatrixWorld(),h.setInitState(),h})}_importJoint(e,n,i,r){let o=new pa(e,n,i,r);if(this.jointHelperRoot){let s=new aa(o);this.jointHelperRoot.add(s),s.renderOrder=this.jointHelperRoot.renderOrder}return o}_importSphereCollider(e,n){let i=new Di(n),r=new un(i);if(e.add(r),this.colliderHelperRoot){let o=new ln(r);this.colliderHelperRoot.add(o),o.renderOrder=this.colliderHelperRoot.renderOrder}return r}_importCapsuleCollider(e,n){let i=new Oi(n),r=new un(i);if(e.add(r),this.colliderHelperRoot){let o=new ln(r);this.colliderHelperRoot.add(o),o.renderOrder=this.colliderHelperRoot.renderOrder}return r}_importPlaneCollider(e,n){let i=new Ui(n),r=new un(i);if(e.add(r),this.colliderHelperRoot){let o=new ln(r);this.colliderHelperRoot.add(o),o.renderOrder=this.colliderHelperRoot.renderOrder}return r}};Gi.EXTENSION_NAME="VRMC_springBone";_a=Gi,ki=class{get name(){return"VRMLoaderPlugin"}constructor(t,e){var n,i,r,o,s,u,a,c,h,d;this.parser=t;let p=e?.helperRoot,f=e?.autoUpdateHumanBones;this.expressionPlugin=(n=e?.expressionPlugin)!=null?n:new Oo(t),this.firstPersonPlugin=(i=e?.firstPersonPlugin)!=null?i:new Do(t),this.humanoidPlugin=(r=e?.humanoidPlugin)!=null?r:new jo(t,{helperRoot:p,autoUpdateHumanBones:f}),this.lookAtPlugin=(o=e?.lookAtPlugin)!=null?o:new ss(t,{helperRoot:p}),this.metaPlugin=(s=e?.metaPlugin)!=null?s:new us(t),this.mtoonMaterialPlugin=(u=e?.mtoonMaterialPlugin)!=null?u:new As(t),this.materialsHDREmissiveMultiplierPlugin=(a=e?.materialsHDREmissiveMultiplierPlugin)!=null?a:new Ss(t),this.materialsV0CompatPlugin=(c=e?.materialsV0CompatPlugin)!=null?c:new Hs(t),this.springBonePlugin=(h=e?.springBonePlugin)!=null?h:new _a(t,{colliderHelperRoot:p,jointHelperRoot:p}),this.nodeConstraintPlugin=(d=e?.nodeConstraintPlugin)!=null?d:new ea(t,{helperRoot:p})}beforeRoot(){return Je(this,null,function*(){yield this.materialsV0CompatPlugin.beforeRoot(),yield this.mtoonMaterialPlugin.beforeRoot()})}loadMesh(t){return Je(this,null,function*(){return yield this.mtoonMaterialPlugin.loadMesh(t)})}getMaterialType(t){let e=this.mtoonMaterialPlugin.getMaterialType(t);return e??null}extendMaterialParams(t,e){return Je(this,null,function*(){yield this.materialsHDREmissiveMultiplierPlugin.extendMaterialParams(t,e),yield this.mtoonMaterialPlugin.extendMaterialParams(t,e)})}afterRoot(t){return Je(this,null,function*(){yield this.metaPlugin.afterRoot(t),yield this.humanoidPlugin.afterRoot(t),yield this.expressionPlugin.afterRoot(t),yield this.lookAtPlugin.afterRoot(t),yield this.firstPersonPlugin.afterRoot(t),yield this.springBonePlugin.afterRoot(t),yield this.nodeConstraintPlugin.afterRoot(t),yield this.mtoonMaterialPlugin.afterRoot(t);let e=t.userData.vrmMeta,n=t.userData.vrmHumanoid;if(e&&n){let i=new ds({scene:t.scene,expressionManager:t.userData.vrmExpressionManager,firstPerson:t.userData.vrmFirstPerson,humanoid:n,lookAt:t.userData.vrmLookAt,meta:e,materials:t.userData.vrmMToonMaterials,springBoneManager:t.userData.vrmSpringBoneManager,nodeConstraintManager:t.userData.vrmNodeConstraintManager});t.userData.vrm=i}})}};Pe=class{constructor(){}};Pe.deepDispose=Ta;Pe.removeUnnecessaryJoints=Ea;Pe.removeUnnecessaryVertices=va;Pe.rotateVRM0=Ra;});var Ma=vo(()=>{Br();Wi();window.VRMKit={GLTFLoader:Ze,VRMLoaderPlugin:ki,VRMUtils:Pe}});Ma();})();
/*! Bundled license information:

@pixiv/three-vrm/lib/three-vrm.module.js:
  (*!
   * @pixiv/three-vrm v3.1.0
   * VRM file loader for three.js.
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-core v3.1.0
   * The implementation of core features of VRM, for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-core is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-mtoon v3.1.0
   * MToon (toon material) module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-materials-mtoon is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-hdr-emissive-multiplier v3.1.0
   * Support VRMC_hdr_emissiveMultiplier for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-materials-hdr-emissive-multiplier is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-materials-v0compat v3.1.0
   * VRM0.0 materials compatibility layer plugin for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-materials-v0compat is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-node-constraint v3.1.0
   * Node constraint module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-node-constraint is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
  (*!
   * @pixiv/three-vrm-springbone v3.1.0
   * Spring bone module for @pixiv/three-vrm
   *
   * Copyright (c) 2019-2024 pixiv Inc.
   * @pixiv/three-vrm-springbone is distributed under MIT License
   * https://github.com/pixiv/three-vrm/blob/release/LICENSE
   *)
*/
