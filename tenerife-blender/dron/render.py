import sys,scene
fr=eval(sys.argv[1]);w=int(sys.argv[2]);S,cam=scene.build();S.render.threads_mode='FIXED';S.render.threads=int(sys.argv[5])
scene.go(S,cam,fr,w,w*9//16,int(sys.argv[4]),sys.argv[3])
