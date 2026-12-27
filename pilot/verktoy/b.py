from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R="D:/Development/Sources/Borre3D/research/01_fritt_public-domain/nb_wideroe_skraafoto/kirkebakken/19600719_Kirkebakken_00"
a=Image.open(R+"2594.jpg")
a.crop((2300,2700,5300,4100)).resize((1500,700)).save("pil/z1.jpg",quality=88)   # hjørnet
a.crop((3900,2700,7400,4400)).resize((1500,729)).save("pil/z2.jpg",quality=88)   # nord + kirke
a.crop((450,1300,3000,3000)).resize((1500,1000)).save("pil/z3.jpg",quality=88)
