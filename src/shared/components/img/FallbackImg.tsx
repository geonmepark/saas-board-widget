import { useEffect, useState } from "react";
import NoImage from "@/assets/icons/noImage.svg?react";

type FallbackImgProps = React.ImgHTMLAttributes<HTMLImageElement>;

const FallbackImg = ({
  src,
  alt,
  width = "100%",
  height = "100%",
  ...rest
}: FallbackImgProps) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <NoImage
        width={width}
        height={height}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      onError={() => setHasError(true)}
      {...rest}
    />
  );
};

export default FallbackImg;
