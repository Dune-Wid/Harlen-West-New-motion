# Motion system

| Interaction | Timing | Technique |
| --- | --- | --- |
| Campaign chapter changes | 480 ms copy, 680 ms photo | A small copy entrance and photographic crossfade. The first photograph paints at full opacity. |
| Campaign rotation | 8.5 s | The timer runs while playback is enabled, the document is visible and the campaign links are unfocused. Choosing a chapter restarts the countdown. |
| Lookbook selection | Up to 520 ms | A short photographic fade and a caption entrance after the user chooses an occasion. The lookbook uses standard document flow. |
| Point of View monogram | 190 ms response | CSS perspective and lighting changes follow a mouse pointer over the framed plaque. The upright plaque is present on touch screens and with reduced motion. |
| Fabric study | 220 ms button rotation | Button input, viewport position and mouse movement turn the cloth. The deferred canvas renders in response to interaction and shuts down on context loss. |

Reduced motion stops campaign autoplay by default and uses static transitions for the lookbook and monogram. The cloth photograph remains available when reduced motion is enabled, WebGL is unavailable or the context is lost. Navigation, product selections and checkout work independently of the motion effects.

The procedural fabric study illustrates shape and texture. Product-specific materials and care instructions must come from approved catalogue information or the garment label.
