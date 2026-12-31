import icons from "@/assets/icons";
import type { SVGAttributes } from "react";

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <>
            <img
                src={icons.exchange}
                alt={`${icons.exchange} logo`}
                loading="lazy"
                className="size-full object-contain"
            />
        </>
    );
}
