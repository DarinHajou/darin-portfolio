import { createContext } from "react";

export const glassPath = "M77 254 Q80 184 118 173 C232 140 652 94 804 100 Q871 100 884 146 C908 231 905 531 884 623 Q877 654 844 660 C721 681 235 681 119 660 Q82 654 77 609 Q58 440 77 254Z";

export const ProjectTransition = createContext<(url: string, screen: DOMRect, glass: string | null) => void>(() => {});
