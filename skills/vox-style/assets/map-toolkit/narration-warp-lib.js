const DUR={{DUR}},LS={{LS}};
// Piecewise-linear time warp: nominal (design) time -> actual time, anchored to narration lines.
// spec entries: [nominalSeconds, lineIndex(float ok) | 'end', extraSeconds?]
function mkTL(spec,nomEnd){
  const X=LS.concat([DUR]);
  const at=i=>{if(i==='end')return DUR;const a=Math.floor(i),f=i-a;return X[Math.min(a,X.length-1)]+(X[Math.min(a+1,X.length-1)]-X[Math.min(a,X.length-1)])*f;};
  const A=spec.map(([n,i,o])=>[n,at(i)+(o||0)]);A.push([nomEnd,DUR]);
  for(let k=1;k<A.length;k++){if(A[k][1]<=A[k-1][1])A[k][1]=A[k-1][1]+0.05;if(A[k][0]<=A[k-1][0])A[k][0]=A[k-1][0]+0.001;}
  const W=t=>{if(t<=A[0][0])return A[0][1]+(t-A[0][0]);
    for(let i=1;i<A.length;i++){if(t<=A[i][0]){const[n0,a0]=A[i-1],[n1,a1]=A[i];return a0+(t-n0)*(a1-a0)/(n1-n0);}}
    const L=A[A.length-1],P=A[A.length-2];return L[1]+(t-L[0])*(L[1]-P[1])/(L[0]-P[0]);};
  const raw=gsap.timeline({paused:true});
  const adj=(v,p)=>{const o=Object.assign({},v),d=v.duration||0;if(!d||d<=0.8)return o;
    const a=W(p),b=W(p+d),nd=Math.max(0.02,b-a),r=nd/d;o.duration=nd;
    if(typeof o.stagger==='number')o.stagger=o.stagger*r;
    if(o.keyframes)o.keyframes=o.keyframes.map(k=>Object.assign({},k,{duration:(k.duration||0)*r}));return o;};
  return {raw,W,
    to(t,v,p){return raw.to(t,adj(v,p),W(p));},
    fromTo(t,f,v,p){return raw.fromTo(t,f,adj(v,p),W(p));},
    set(t,v,p){return raw.set(t,v,W(p||0));}};
}
