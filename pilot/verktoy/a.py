from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R="D:/Development/Sources/Borre3D/research/01_fritt_public-domain/nb_wideroe_skraafoto/kirkebakken/"
for n in("19600719_Kirkebakken_002594","19600719_Kirkebakken_002595"):
    i=Image.open(R+n+".jpg");print(n,i.size);j=i.copy();j.thumbnail((1500,1500));j.save(f"pil/{n[-4:]}.jpg",quality=88)
