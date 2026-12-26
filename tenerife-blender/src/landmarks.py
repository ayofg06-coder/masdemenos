# One emblematic building per municipality: name in the map data (Overture/OSM)
LM={"Adeje":"Iglesia de Santa Úrsula","Arafo":"Iglesia de San Juan Degollado","Arico":"Iglesia de San Juan Bautista","Arona":"Iglesia de San Antonio Abad","Buenavista del Norte":"Faro de Teno","Candelaria":"Basilica Nuestra Señora de Candelaria","El Rosario":"Iglesia Nuestra Señora de la Esperanza","El Sauzal":"Iglesia de San Pedro Apostol","El Tanque":"Iglesia de San Antonio de Padua","Fasnia":"Iglesia de San Joaquín","Garachico":"Castillo de San Miguel","Granadilla de Abona":"Iglesia de San Antonio de Padua","Guía de Isora":"Iglesia Nuestra Señora de la Luz","Güímar":"Iglesia de San Pedro","Icod de los Vinos":"Iglesia de San Marcos Evangelista","La Guancha":"Iglesia del Dulce Nombre de Jesús","La Matanza de Acentejo":"Iglesia El Salvador","La Orotava":"Iglesia de Nuestra Señora de la Concepción","La Victoria de Acentejo":"Iglesia de Nuestra Señora de la Victoria","Los Realejos":"Iglesia de Santiago Apostol","Los Silos":"Iglesia Nuestra Señora de la Luz","Puerto de la Cruz":"Iglesia de Nuestra Señora de la Peña de Francia","San Cristóbal de La Laguna":"Catedral de Nuestra Señora de los Remedios o San Cristóbal de la Laguna","San Juan de la Rambla":"Iglesia de San Juan Bautista","San Miguel de Abona":"Iglesia San Miguel","Santa Cruz de Tenerife":"Auditorio de Tenerife Adán Martín","Santa Úrsula":"Iglesia de Santa Úrsula","Santiago del Teide":"Iglesia de San Fernando Rey","Tacoronte":"Iglesia de Santa Catalina Mártir de Alejandría","Tegueste":"Iglesia de San Marcos Evangelista","Vilaflor de Chasna":"Iglesia San Pedro Apóstol"}
import numpy as np
W,N,X,Y,U,ZX=310000,3164000,82000,68000,100.,1.3
class Soup:
    def __init__(s):s.v=[];s.f=[];s.m=[]
    def grid(s,P,m,closed=False):  # P: (rows,cols,3)
        r,c,_=P.shape;o=len(s.v);s.v+=P.reshape(-1,3).tolist()
        for i in range(r-1):
            for j in range(c if closed else c-1):
                k=(j+1)%c;s.f.append((o+i*c+j,o+i*c+k,o+(i+1)*c+k,o+(i+1)*c+j));s.m.append(m)
    def prism(s,r,z0,z1,mw,mt):
        n=len(r);o=len(s.v);s.v+=[(*p,z0) for p in r]+[(*p,z1) for p in r]
        for i in range(n):s.f.append((o+i,o+(i+1)%n,o+n+(i+1)%n,o+n+i));s.m.append(mw)
        s.f.append(tuple(range(o+n,o+2*n)));s.m.append(mt)
    def lathe(s,c,prof,mats,n=32):
        a=np.linspace(0,2*np.pi,n,endpoint=False)
        for (r0,z0),(r1,z1),m in zip(prof,prof[1:],mats):
            s.grid(np.array([[(c[0]+r*np.cos(t),c[1]+r*np.sin(t),z) for t in a] for r,z in((r0,z0),(r1,z1))]),m,True)
def ccw(r):
    r=np.asarray(r)[:-1];a=np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1]);return r if a>0 else r[::-1]
def faro(r,z):
    """20 m cylindrical tower, white with red bands, twin galleries, white cupola (Wikipedia, Punta de Teno)."""
    S=Soup();c=r.mean(0);b=z-.5;p=[(3,b),(3,b+1),(2.1,b+1)];m=["blanco","blanco"];h=b+1
    for i in range(7):h+=2;p.append((2.1,h));m.append("rojo" if i%2 else "blanco")
    p+=[(3,h),(3,h+.4),(1.7,h+.4),(1.7,h+1.9),(2.4,h+1.9),(2.4,h+2.2),(1.3,h+2.2),(1.3,h+4),(1.6,h+4),(1.1,h+4.8),(.02,h+5.2)];m+=["blanco"]*7+["vidrio"]+["blanco"]*3
    S.lathe(c,p,m);return S
def castillo(r,z):
    """Real footprint, two storeys with a gun platform. shortcut: height (9 m) estimated, replace when a measured elevation is found."""
    S=Soup();b=z-2;S.prism(r,b,z+8,"basalto","plaza");c=r.mean(0);k=c+(r-c)*.93;n=len(r)
    S.grid(np.array([[(*p,z+9) for p in r],[(*p,z+9) for p in k]]),"basalto",True);S.grid(np.array([[(*p,z+8) for p in r],[(*p,z+9) for p in r]]),"basalto",True);S.grid(np.array([[(*p,z+9) for p in k],[(*p,z+8) for p in k]]),"basalto",True)
    for g in((-7.85,-8.65),(6.65,6.85)):S.lathe(FC+np.array(g),[(.1,z+5.2),(.95,z+6.4),(.95,z+10),(1.15,z+10),(1.15,z+10.25),(.8,z+10.9),(.02,z+11.5)],["basalto"]*6,20)
    return S
FC=None
def make(name,ring,z):
    global FC
    ring=np.asarray(ring);FC=ring.mean(0);r=ccw(ring)
    f={"Buenavista del Norte":faro,"Garachico":castillo}.get(name)
    if f:S=f(r,z)
    else:S=Soup();S.prism(r,z-3,z+9,"pendiente","teja")  # footprint volume until photo reference is available
    v=(np.array(S.v)-[W+X/2,N-Y/2,0])/U;v[:,2]*=ZX;return v,S.f,S.m,bool(f)
