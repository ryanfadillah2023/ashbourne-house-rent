import { PhotoIcon } from "@heroicons/react/24/outline";

// First photo of a property, or a quiet placeholder when the owner has not uploaded one.
const PropertyImage = ({ property, className = "h-44" }) => {
  const image = property?.propertyImage?.[0];
  if (image?.path) {
    return (
      <img
        src={image.path}
        alt={`Photo of ${property.propertyAddress}`}
        loading="lazy"
        className={`${className} w-full bg-zinc-800 object-cover`}
      />
    );
  }
  return (
    <div className={`${className} flex w-full flex-col items-center justify-center gap-2 bg-zinc-800/70 text-zinc-500`}>
      <PhotoIcon className="h-8 w-8" aria-hidden="true" />
      <span className="text-xs">No photo yet</span>
    </div>
  );
};

export default PropertyImage;
