(()=>{var h=(n,t)=>()=>(n&&(t=n(n=0)),t);var le=(n,t)=>()=>(t||n((t={exports:{}}).exports,t),t.exports);var e,O,me,fe,de,H,V,ge,Ce,Se,Te,Me,_e,ve,Ae,Fe,Be,Re,be,Ge,Le,ye,De,Pe,Ee,Ue,we,Ne,Ie,Oe,He,Ve,ke,ze,We,qe,Qe,Ke,Xe,je,k,Ze,Ye,Je,$e,et,tt,rt,ot,z,at,st,W,g,it,q,nt,pt,lt,ct,ut,ht,xt,mt,ft,dt,gt,Ct,St,Tt,Mt,_t,vt,At,Ft,Bt,Rt,bt,Gt,Lt,yt,Dt,Pt,Et,Ut,wt,Nt,It,Ot,Ht,Vt,kt,zt,Wt,qt,Qt,Kt,Xt,jt,Zt,Yt,Jt,$t,er,tr,rr,or,ar,sr,ir,nr,pr,lr,cr,ur,hr,xr,E,mr,fr,dr,gr,Cr,Sr,Tr,Mr,_r,vr,Ar,Fr,Br,Rr,br,Gr,Lr,yr,S,Dr,Pr,Er,Ur,wr,Nr,Ir,Or,Hr,Vr,kr,zr,Wr,qr,Qr,Kr,Xr,jr,Zr,Yr,Jr,$r,eo,to,ro,oo,ao,so,io,no,po,lo,co,uo,ho,xo,mo,fo,go,Co,So,To,Mo,_o,vo,Ao,Fo,Bo,Ro,bo,Go,Lo,yo,Q,Do,Po,Eo,Uo,wo,No,Io,Oo,Ho,Vo,ko,zo,Wo,qo,Qo,Ko,K,X,Xo,jo,Zo,Yo,Jo,$o,ea,ta,ra,oa,aa,sa,ia,na,pa,la,ca,ua,ha,xa,ma,fa,j,da,ga,Ca,Sa,Ta,Ma,_a,va,Aa,Fa,Ba,Ra,ba,Ga,La,ya,Da,Pa,Ea,Z,Ua,wa,Na,Ia,Oa,Ha,Va,ka,za,Wa,qa,Qa,Ka,Xa,ja,Za,Ya,Ja,$a,es,ts,rs,os,as,ss,is,ns,ps,ls,cs,us,hs,xs,ms,fs,ds,gs,Cs,Ss,Ts,Ms,_s,vs,As,Fs,Bs,Rs,bs,Gs,Ls,ys,Ds,Ps,Es,Us,ws,Ns,Is,Os,Y,Hs,Vs,ks,zs,Ws,qs,J,Qs,Ks,Xs,js,Zs,Ys,Js,$s,$,ei,ti,ri,m,oi,ai,si,ii,ni,pi,li,ci,ui,hi,xi,mi,fi,di,gi,Ci,Si,Ti,Mi,_i,vi,Ai,Fi,Bi,Ri,bi,Gi,Li,yi,Di,Pi,Ei,Ui,wi,Ni,Ii,Oi,Hi,Vi,ki,zi,Wi,qi,Qi,Ki,Xi,ji,Zi,Yi,Ji,$i,en,tn,C,rn,on,an,sn,nn,pn,ln,u,T,cn,un,hn,xn,mn,fn,dn,gn,Cn,M,Sn,Tn,Mn,_n,vn,An,Fn,Bn,Rn,bn,Gn,Ln,f=h(()=>{e=window.THREE,O=e.ACESFilmicToneMapping,me=e.AddEquation,fe=e.AddOperation,de=e.AdditiveAnimationBlendMode,H=e.AdditiveBlending,V=e.AgXToneMapping,ge=e.AlphaFormat,Ce=e.AlwaysCompare,Se=e.AlwaysDepth,Te=e.AlwaysStencilFunc,Me=e.AmbientLight,_e=e.AnimationAction,ve=e.AnimationClip,Ae=e.AnimationLoader,Fe=e.AnimationMixer,Be=e.AnimationObjectGroup,Re=e.AnimationUtils,be=e.ArcCurve,Ge=e.ArrayCamera,Le=e.ArrowHelper,ye=e.AttachedBindMode,De=e.Audio,Pe=e.AudioAnalyser,Ee=e.AudioContext,Ue=e.AudioListener,we=e.AudioLoader,Ne=e.AxesHelper,Ie=e.BackSide,Oe=e.BasicDepthPacking,He=e.BasicShadowMap,Ve=e.BatchedMesh,ke=e.Bone,ze=e.BooleanKeyframeTrack,We=e.Box2,qe=e.Box3,Qe=e.Box3Helper,Ke=e.BoxGeometry,Xe=e.BoxHelper,je=e.BufferAttribute,k=e.BufferGeometry,Ze=e.BufferGeometryLoader,Ye=e.ByteType,Je=e.Cache,$e=e.Camera,et=e.CameraHelper,tt=e.CanvasTexture,rt=e.CapsuleGeometry,ot=e.CatmullRomCurve3,z=e.CineonToneMapping,at=e.CircleGeometry,st=e.ClampToEdgeWrapping,W=e.Clock,g=e.Color,it=e.ColorKeyframeTrack,q=e.ColorManagement,nt=e.CompressedArrayTexture,pt=e.CompressedCubeTexture,lt=e.CompressedTexture,ct=e.CompressedTextureLoader,ut=e.ConeGeometry,ht=e.ConstantAlphaFactor,xt=e.ConstantColorFactor,mt=e.CubeCamera,ft=e.CubeReflectionMapping,dt=e.CubeRefractionMapping,gt=e.CubeTexture,Ct=e.CubeTextureLoader,St=e.CubeUVReflectionMapping,Tt=e.CubicBezierCurve,Mt=e.CubicBezierCurve3,_t=e.CubicInterpolant,vt=e.CullFaceBack,At=e.CullFaceFront,Ft=e.CullFaceFrontBack,Bt=e.CullFaceNone,Rt=e.Curve,bt=e.CurvePath,Gt=e.CustomBlending,Lt=e.CustomToneMapping,yt=e.CylinderGeometry,Dt=e.Cylindrical,Pt=e.Data3DTexture,Et=e.DataArrayTexture,Ut=e.DataTexture,wt=e.DataTextureLoader,Nt=e.DataUtils,It=e.DecrementStencilOp,Ot=e.DecrementWrapStencilOp,Ht=e.DefaultLoadingManager,Vt=e.DepthFormat,kt=e.DepthStencilFormat,zt=e.DepthTexture,Wt=e.DetachedBindMode,qt=e.DirectionalLight,Qt=e.DirectionalLightHelper,Kt=e.DiscreteInterpolant,Xt=e.DisplayP3ColorSpace,jt=e.DodecahedronGeometry,Zt=e.DoubleSide,Yt=e.DstAlphaFactor,Jt=e.DstColorFactor,$t=e.DynamicCopyUsage,er=e.DynamicDrawUsage,tr=e.DynamicReadUsage,rr=e.EdgesGeometry,or=e.EllipseCurve,ar=e.EqualCompare,sr=e.EqualDepth,ir=e.EqualStencilFunc,nr=e.EquirectangularReflectionMapping,pr=e.EquirectangularRefractionMapping,lr=e.Euler,cr=e.EventDispatcher,ur=e.ExtrudeGeometry,hr=e.FileLoader,xr=e.Float16BufferAttribute,E=e.Float32BufferAttribute,mr=e.Float64BufferAttribute,fr=e.FloatType,dr=e.Fog,gr=e.FogExp2,Cr=e.FramebufferTexture,Sr=e.FrontSide,Tr=e.Frustum,Mr=e.GLBufferAttribute,_r=e.GLSL1,vr=e.GLSL3,Ar=e.GreaterCompare,Fr=e.GreaterDepth,Br=e.GreaterEqualCompare,Rr=e.GreaterEqualDepth,br=e.GreaterEqualStencilFunc,Gr=e.GreaterStencilFunc,Lr=e.GridHelper,yr=e.Group,S=e.HalfFloatType,Dr=e.HemisphereLight,Pr=e.HemisphereLightHelper,Er=e.IcosahedronGeometry,Ur=e.ImageBitmapLoader,wr=e.ImageLoader,Nr=e.ImageUtils,Ir=e.IncrementStencilOp,Or=e.IncrementWrapStencilOp,Hr=e.InstancedBufferAttribute,Vr=e.InstancedBufferGeometry,kr=e.InstancedInterleavedBuffer,zr=e.InstancedMesh,Wr=e.Int16BufferAttribute,qr=e.Int32BufferAttribute,Qr=e.Int8BufferAttribute,Kr=e.IntType,Xr=e.InterleavedBuffer,jr=e.InterleavedBufferAttribute,Zr=e.Interpolant,Yr=e.InterpolateDiscrete,Jr=e.InterpolateLinear,$r=e.InterpolateSmooth,eo=e.InvertStencilOp,to=e.KeepStencilOp,ro=e.KeyframeTrack,oo=e.LOD,ao=e.LatheGeometry,so=e.Layers,io=e.LessCompare,no=e.LessDepth,po=e.LessEqualCompare,lo=e.LessEqualDepth,co=e.LessEqualStencilFunc,uo=e.LessStencilFunc,ho=e.Light,xo=e.LightProbe,mo=e.Line,fo=e.Line3,go=e.LineBasicMaterial,Co=e.LineCurve,So=e.LineCurve3,To=e.LineDashedMaterial,Mo=e.LineLoop,_o=e.LineSegments,vo=e.LinearDisplayP3ColorSpace,Ao=e.LinearEncoding,Fo=e.LinearFilter,Bo=e.LinearInterpolant,Ro=e.LinearMipMapLinearFilter,bo=e.LinearMipMapNearestFilter,Go=e.LinearMipmapLinearFilter,Lo=e.LinearMipmapNearestFilter,yo=e.LinearSRGBColorSpace,Q=e.LinearToneMapping,Do=e.LinearTransfer,Po=e.Loader,Eo=e.LoaderUtils,Uo=e.LoadingManager,wo=e.LoopOnce,No=e.LoopPingPong,Io=e.LoopRepeat,Oo=e.LuminanceAlphaFormat,Ho=e.LuminanceFormat,Vo=e.MOUSE,ko=e.Material,zo=e.MaterialLoader,Wo=e.MathUtils,qo=e.Matrix3,Qo=e.Matrix4,Ko=e.MaxEquation,K=e.Mesh,X=e.MeshBasicMaterial,Xo=e.MeshDepthMaterial,jo=e.MeshDistanceMaterial,Zo=e.MeshLambertMaterial,Yo=e.MeshMatcapMaterial,Jo=e.MeshNormalMaterial,$o=e.MeshPhongMaterial,ea=e.MeshPhysicalMaterial,ta=e.MeshStandardMaterial,ra=e.MeshToonMaterial,oa=e.MinEquation,aa=e.MirroredRepeatWrapping,sa=e.MixOperation,ia=e.MultiplyBlending,na=e.MultiplyOperation,pa=e.NearestFilter,la=e.NearestMipMapLinearFilter,ca=e.NearestMipMapNearestFilter,ua=e.NearestMipmapLinearFilter,ha=e.NearestMipmapNearestFilter,xa=e.NeverCompare,ma=e.NeverDepth,fa=e.NeverStencilFunc,j=e.NoBlending,da=e.NoColorSpace,ga=e.NoToneMapping,Ca=e.NormalAnimationBlendMode,Sa=e.NormalBlending,Ta=e.NotEqualCompare,Ma=e.NotEqualDepth,_a=e.NotEqualStencilFunc,va=e.NumberKeyframeTrack,Aa=e.Object3D,Fa=e.ObjectLoader,Ba=e.ObjectSpaceNormalMap,Ra=e.OctahedronGeometry,ba=e.OneFactor,Ga=e.OneMinusConstantAlphaFactor,La=e.OneMinusConstantColorFactor,ya=e.OneMinusDstAlphaFactor,Da=e.OneMinusDstColorFactor,Pa=e.OneMinusSrcAlphaFactor,Ea=e.OneMinusSrcColorFactor,Z=e.OrthographicCamera,Ua=e.P3Primaries,wa=e.PCFShadowMap,Na=e.PCFSoftShadowMap,Ia=e.PMREMGenerator,Oa=e.Path,Ha=e.PerspectiveCamera,Va=e.Plane,ka=e.PlaneGeometry,za=e.PlaneHelper,Wa=e.PointLight,qa=e.PointLightHelper,Qa=e.Points,Ka=e.PointsMaterial,Xa=e.PolarGridHelper,ja=e.PolyhedronGeometry,Za=e.PositionalAudio,Ya=e.PropertyBinding,Ja=e.PropertyMixer,$a=e.QuadraticBezierCurve,es=e.QuadraticBezierCurve3,ts=e.Quaternion,rs=e.QuaternionKeyframeTrack,os=e.QuaternionLinearInterpolant,as=e.RED_GREEN_RGTC2_Format,ss=e.RED_RGTC1_Format,is=e.REVISION,ns=e.RGBADepthPacking,ps=e.RGBAFormat,ls=e.RGBAIntegerFormat,cs=e.RGBA_ASTC_10x10_Format,us=e.RGBA_ASTC_10x5_Format,hs=e.RGBA_ASTC_10x6_Format,xs=e.RGBA_ASTC_10x8_Format,ms=e.RGBA_ASTC_12x10_Format,fs=e.RGBA_ASTC_12x12_Format,ds=e.RGBA_ASTC_4x4_Format,gs=e.RGBA_ASTC_5x4_Format,Cs=e.RGBA_ASTC_5x5_Format,Ss=e.RGBA_ASTC_6x5_Format,Ts=e.RGBA_ASTC_6x6_Format,Ms=e.RGBA_ASTC_8x5_Format,_s=e.RGBA_ASTC_8x6_Format,vs=e.RGBA_ASTC_8x8_Format,As=e.RGBA_BPTC_Format,Fs=e.RGBA_ETC2_EAC_Format,Bs=e.RGBA_PVRTC_2BPPV1_Format,Rs=e.RGBA_PVRTC_4BPPV1_Format,bs=e.RGBA_S3TC_DXT1_Format,Gs=e.RGBA_S3TC_DXT3_Format,Ls=e.RGBA_S3TC_DXT5_Format,ys=e.RGB_BPTC_SIGNED_Format,Ds=e.RGB_BPTC_UNSIGNED_Format,Ps=e.RGB_ETC1_Format,Es=e.RGB_ETC2_Format,Us=e.RGB_PVRTC_2BPPV1_Format,ws=e.RGB_PVRTC_4BPPV1_Format,Ns=e.RGB_S3TC_DXT1_Format,Is=e.RGFormat,Os=e.RGIntegerFormat,Y=e.RawShaderMaterial,Hs=e.Ray,Vs=e.Raycaster,ks=e.Rec709Primaries,zs=e.RectAreaLight,Ws=e.RedFormat,qs=e.RedIntegerFormat,J=e.ReinhardToneMapping,Qs=e.RenderTarget,Ks=e.RepeatWrapping,Xs=e.ReplaceStencilOp,js=e.ReverseSubtractEquation,Zs=e.RingGeometry,Ys=e.SIGNED_RED_GREEN_RGTC2_Format,Js=e.SIGNED_RED_RGTC1_Format,$s=e.SRGBColorSpace,$=e.SRGBTransfer,ei=e.Scene,ti=e.ShaderChunk,ri=e.ShaderLib,m=e.ShaderMaterial,oi=e.ShadowMaterial,ai=e.Shape,si=e.ShapeGeometry,ii=e.ShapePath,ni=e.ShapeUtils,pi=e.ShortType,li=e.Skeleton,ci=e.SkeletonHelper,ui=e.SkinnedMesh,hi=e.Source,xi=e.Sphere,mi=e.SphereGeometry,fi=e.Spherical,di=e.SphericalHarmonics3,gi=e.SplineCurve,Ci=e.SpotLight,Si=e.SpotLightHelper,Ti=e.Sprite,Mi=e.SpriteMaterial,_i=e.SrcAlphaFactor,vi=e.SrcAlphaSaturateFactor,Ai=e.SrcColorFactor,Fi=e.StaticCopyUsage,Bi=e.StaticDrawUsage,Ri=e.StaticReadUsage,bi=e.StereoCamera,Gi=e.StreamCopyUsage,Li=e.StreamDrawUsage,yi=e.StreamReadUsage,Di=e.StringKeyframeTrack,Pi=e.SubtractEquation,Ei=e.SubtractiveBlending,Ui=e.TOUCH,wi=e.TangentSpaceNormalMap,Ni=e.TetrahedronGeometry,Ii=e.Texture,Oi=e.TextureLoader,Hi=e.TorusGeometry,Vi=e.TorusKnotGeometry,ki=e.Triangle,zi=e.TriangleFanDrawMode,Wi=e.TriangleStripDrawMode,qi=e.TrianglesDrawMode,Qi=e.TubeGeometry,Ki=e.TwoPassDoubleSide,Xi=e.UVMapping,ji=e.Uint16BufferAttribute,Zi=e.Uint32BufferAttribute,Yi=e.Uint8BufferAttribute,Ji=e.Uint8ClampedBufferAttribute,$i=e.Uniform,en=e.UniformsGroup,tn=e.UniformsLib,C=e.UniformsUtils,rn=e.UnsignedByteType,on=e.UnsignedInt248Type,an=e.UnsignedIntType,sn=e.UnsignedShort4444Type,nn=e.UnsignedShort5551Type,pn=e.UnsignedShortType,ln=e.VSMShadowMap,u=e.Vector2,T=e.Vector3,cn=e.Vector4,un=e.VectorKeyframeTrack,hn=e.VideoTexture,xn=e.WebGL1Renderer,mn=e.WebGL3DRenderTarget,fn=e.WebGLArrayRenderTarget,dn=e.WebGLCoordinateSystem,gn=e.WebGLCubeRenderTarget,Cn=e.WebGLMultipleRenderTargets,M=e.WebGLRenderTarget,Sn=e.WebGLRenderer,Tn=e.WebGLUtils,Mn=e.WebGPUCoordinateSystem,_n=e.WireframeGeometry,vn=e.WrapAroundEnding,An=e.ZeroCurvatureEnding,Fn=e.ZeroFactor,Bn=e.ZeroSlopeEnding,Rn=e.ZeroStencilOp,bn=e._SRGBAFormat,Gn=e.createCanvasElement,Ln=e.sRGBEncoding});var B,U=h(()=>{B={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`}});var c,ce,w,ue,d,_=h(()=>{f();c=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},ce=new Z(-1,1,1,-1,0,1),w=class extends k{constructor(){super(),this.setAttribute("position",new E([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new E([0,2,0,0,2,0],2))}},ue=new w,d=class{constructor(t){this._mesh=new K(ue,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,ce)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}});var v,N=h(()=>{f();_();v=class extends c{constructor(t,r){super(),this.textureID=r!==void 0?r:"tDiffuse",t instanceof m?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=C.clone(t.uniforms),this.material=new m({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new d(this.material)}render(t,r,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}});var F,R,I=h(()=>{_();F=class extends c{constructor(t,r){super(),this.scene=t,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,r,a){let s=t.getContext(),o=t.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let i,l;this.inverse?(i=0,l=1):(i=1,l=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,i,4294967295),o.buffers.stencil.setClear(l),o.buffers.stencil.setLocked(!0),t.setRenderTarget(a),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}},R=class extends c{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}});var b,ee=h(()=>{f();U();N();I();I();b=class{constructor(t,r){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),r===void 0){let a=t.getSize(new u);this._width=a.width,this._height=a.height,r=new M(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:S}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new v(B),this.copyPass.material.blending=j,this.clock=new W}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,r){this.passes.splice(r,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let r=this.passes.indexOf(t);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(t){for(let r=t+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let r=this.renderer.getRenderTarget(),a=!1;for(let s=0,o=this.passes.length;s<o;s++){let i=this.passes[s];if(i.enabled!==!1){if(i.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),i.render(this.renderer,this.writeBuffer,this.readBuffer,t,a),i.needsSwap){if(a){let l=this.renderer.getContext(),p=this.renderer.state.buffers.stencil;p.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),p.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}F!==void 0&&(i instanceof F?a=!0:i instanceof R&&(a=!1))}}this.renderer.setRenderTarget(r)}reset(t){if(t===void 0){let r=this.renderer.getSize(new u);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,r){this._width=t,this._height=r;let a=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(a,s),this.renderTarget2.setSize(a,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(a,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}});var G,te=h(()=>{f();_();G=class extends c{constructor(t,r,a=null,s=null,o=null){super(),this.scene=t,this.camera=r,this.overrideMaterial=a,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new g}render(t,r,a){let s=t.autoClear;t.autoClear=!1;let o,i;this.overrideMaterial!==null&&(i=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor)),this.clearAlpha!==null&&(o=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=i),t.autoClear=s}}});var re,oe=h(()=>{f();re={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new g(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`}});var A,ae=h(()=>{f();_();U();oe();A=class n extends c{constructor(t,r,a,s){super(),this.strength=r!==void 0?r:1,this.radius=a,this.threshold=s,this.resolution=t!==void 0?new u(t.x,t.y):new u(256,256),this.clearColor=new g(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);this.renderTargetBright=new M(o,i,{type:S}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let x=0;x<this.nMips;x++){let D=new M(o,i,{type:S});D.texture.name="UnrealBloomPass.h"+x,D.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(D);let P=new M(o,i,{type:S});P.texture.name="UnrealBloomPass.v"+x,P.texture.generateMipmaps=!1,this.renderTargetsVertical.push(P),o=Math.round(o/2),i=Math.round(i/2)}let l=re;this.highPassUniforms=C.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new m({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];let p=[3,5,7,9,11];o=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);for(let x=0;x<this.nMips;x++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(p[x])),this.separableBlurMaterials[x].uniforms.invSize.value=new u(1/o,1/i),o=Math.round(o/2),i=Math.round(i/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let pe=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=pe,this.bloomTintColors=[new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let y=B;this.copyUniforms=C.clone(y.uniforms),this.blendMaterial=new m({uniforms:this.copyUniforms,vertexShader:y.vertexShader,fragmentShader:y.fragmentShader,blending:H,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new g,this.oldClearAlpha=1,this.basic=new X,this.fsQuad=new d(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,r){let a=Math.round(t/2),s=Math.round(r/2);this.renderTargetBright.setSize(a,s);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(a,s),this.renderTargetsVertical[o].setSize(a,s),this.separableBlurMaterials[o].uniforms.invSize.value=new u(1/a,1/s),a=Math.round(a/2),s=Math.round(s/2)}render(t,r,a,s,o){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let i=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),o&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=a.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=a.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let l=this.renderTargetBright;for(let p=0;p<this.nMips;p++)this.fsQuad.material=this.separableBlurMaterials[p],this.separableBlurMaterials[p].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[p].uniforms.direction.value=n.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[p]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[p].uniforms.colorTexture.value=this.renderTargetsHorizontal[p].texture,this.separableBlurMaterials[p].uniforms.direction.value=n.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[p]),t.clear(),this.fsQuad.render(t),l=this.renderTargetsVertical[p];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(a),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=i}getSeperableBlurMaterial(t){let r=[];for(let a=0;a<t;a++)r.push(.39894*Math.exp(-.5*a*a/(t*t))/t);return new m({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new u(.5,.5)},direction:{value:new u(.5,.5)},gaussianCoefficients:{value:r}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new m({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};A.BlurDirectionX=new u(1,0);A.BlurDirectionY=new u(0,1)});var se,ie=h(()=>{se={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = OptimizedCineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`}});var L,ne=h(()=>{f();_();ie();L=class extends c{constructor(){super();let t=se;this.uniforms=C.clone(t.uniforms),this.material=new Y({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new d(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,r,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},q.getTransfer(this._outputColorSpace)===$&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Q?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===J?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===z?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===O?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===V&&(this.material.defines.AGX_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(r),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}});var he=le(()=>{ee();te();ae();N();ne();window.PostKit={EffectComposer:b,RenderPass:G,UnrealBloomPass:A,ShaderPass:v,OutputPass:L}});he();})();
