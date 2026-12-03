# Motion system

| Interaction | Timing | Technique |
| --- | --- | --- |
| Campaign chapter changes | 560 ms copy, 760 ms photo | A small copy entrance and a masked photographic transition. The first photo paints at full opacity. |
| Campaign rotation | 8.5 s | The rail shows the active chapter's progress. The timer runs while enabled, the section is onscreen, the document is visible and the campaign actions are unfocused. |
| Campaign photograph | About 220 ms pointer response | The photo shifts slightly within its frame on a mouse move. Supporting desktop browsers also scale the photograph during scroll exit. |
| Lookbook interaction | Up to 670 ms | A small photo zoom and shifted arrow on hover or focus. The three cards stay in document flow. |
| Point of View monogram | 190 ms response | CSS perspective and lighting follow the pointer over the original monogram. |
| Fabric study | 220 ms button rotation | Button input, viewport position and mouse movement turn the cloth. The deferred canvas renders on interaction and uses the photograph as a fallback. |

Reduced motion disables autoplay by default and removes photographic movement, rail animation and the monogram tilt. The fabric study uses the still photograph. Native scrolling, catalogue controls and commerce remain available in every motion mode.
