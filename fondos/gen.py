import random,sys
def make(name,W,H,pitch,key,dark,seed,acc_n,avoid=None):
    random.seed(seed)
    r=key*.27;e=key*.045
    if dark:
        bg=("#1A1D23","#121418");face="#1F232A";edge="#0E1013";hi="#272C34"
        accs=[("#E4DDCC","#B9B1A0"),("#E4DDCC","#B9B1A0"),("#E4DDCC","#B9B1A0"),("#C58B55","#94622F"),("#8E939D","#656A74")]
    else:
        bg=("#E9E8EE","#DAD9E0");face="#F6F6F8";edge="#C6C5CE";hi="#FFFFFF"
        accs=[("#2B2D32","#0F1012"),("#2B2D32","#0F1012"),("#AAABB3","#85868F"),("#AAABB3","#85868F"),("#C58B55","#94622F")]
    cols=int(W/pitch)+3;rows=int(H/pitch)+3
    ox=(W-(cols*pitch-(pitch-key)))/2;oy=(H-(rows*pitch-(pitch-key)))/2
    cells=[(c,i) for c in range(cols) for i in range(rows)]
    acc={}
    for c,i in random.sample(cells,acc_n):
        x=ox+c*pitch;y=oy+i*pitch
        if avoid and avoid[0]<x<avoid[2] and avoid[1]<y<avoid[3] and random.random()<.7: continue
        acc[(c,i)]=random.choice(accs)
    s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/></linearGradient><filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="{key*.06:.1f}" stdDeviation="{key*.05:.1f}" flood-color="#000" flood-opacity="{.35 if dark else .12}"/></filter></defs><rect width="{W}" height="{H}" fill="url(#b)"/><g filter="url(#s)">']
    for c in range(cols):
        for i in range(rows):
            x=ox+c*pitch;y=oy+i*pitch
            f,ed=(acc[(c,i)] if (c,i) in acc else (face,edge))
            s.append(f'<rect x="{x:.1f}" y="{y+e:.1f}" width="{key}" height="{key}" rx="{r:.1f}" fill="{ed}"/><rect x="{x:.1f}" y="{y:.1f}" width="{key}" height="{key-e:.1f}" rx="{r:.1f}" fill="{f}"/>')
    s.append('</g></svg>')
    open(name+'.svg','w').write(''.join(s))
make('laptop-claro-3840x2160',3840,2160,120,98,False,7,50)
make('iphone-oscuro-2160x4680',2160,4680,160,130,True,11,45,avoid=(250,900,1950,2300))
make('ipad-oscuro-3840x2880',3840,2880,150,122,True,5,60)
