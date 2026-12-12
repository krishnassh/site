import Image from "next/image";
import { buttons } from "@/data/buttons";

export function Buttons() {
  return (
    <ul className="mt-8 flex flex-wrap gap-2">
      {buttons.map(({ file, alt, href }) => {
        const image = (
          <Image
            src={`/88x31/${file}`}
            alt={alt}
            title={alt}
            width={88}
            height={31}
            unoptimized
            className="block [image-rendering:pixelated]"
          />
        );

        return (
          <li key={file}>
            {href ? (
              <a href={href} target="_blank" rel="noopener">
                {image}
              </a>
            ) : (
              image
            )}
          </li>
        );
      })}
    </ul>
  );
}
