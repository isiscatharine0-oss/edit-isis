import cv2,json,sys
cap=cv2.VideoCapture(sys.argv[1]);fps=cap.get(5)
cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
out=[];i=0
while True:
  ok=cap.grab()
  if not ok: break
  if i%6==0:
    ok,fr=cap.retrieve();g=cv2.cvtColor(cv2.resize(fr,(540,960)),cv2.COLOR_BGR2GRAY)
    fs=cc.detectMultiScale(g,1.1,6,minSize=(40,40))
    if len(fs):
      x,y,w,h=max(fs,key=lambda f:f[2]*f[3]);out.append({"t":round(i/fps,3),"cx":(x+w/2)/540,"cy":(y+h/2)/960,"h":h/960})
  i+=1
json.dump(out,open(sys.argv[2],'w'))
print(len(out),'detections of',i//6)
