import Image from "next/image";
import Link from "next/link";

type BlogPostImageProps = {
  href?: string;
  src: string;
  alt: string;
  className?: string;
};

export function BlogPostImage({ href, src, alt, className = "" }: BlogPostImageProps) {
  const frameClass =
    "relative block w-[12.5rem] h-[8.5rem] sm:w-[14rem] sm:h-[9.25rem] overflow-hidden rounded-l-full scale-x-[1.12] origin-left";

  const inner = (
    <div className={`${frameClass} ${href ? "hover:opacity-95 transition-opacity" : ""}`}>
      <Image src={src} alt={alt} fill className="object-cover" sizes="280px" />
    </div>
  );

  return (
    <div className={`relative shrink-0 ${className}`}>
      {href ? (
        <Link href={href} className="block">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}
