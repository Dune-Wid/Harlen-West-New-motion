# Motion system

| Interaction | Timing | Technique |
| --- | --- | --- |
| Link and control feedback | 180 ms | Background and small directional transforms |
| Search and menu entry | 320–360 ms | Existing eased overlay keyframes and native dialog focus |
| Chapter transitions | 460 ms text, 650 ms image | One image crossfade and a 6 px text entrance. The first photograph paints without an opening fade. |
| Chapter interval | 8.5 seconds | Timer runs only while the page is visible, the collection link is unfocused and rotation is enabled. Manual chapter selection restarts the countdown. |
| Lookbook depth | Viewport entry to mid-view | Sticky photographic plates with a perspective and scale entrance on supporting desktop browsers. Static sequence on mobile and with reduced motion. |
| Fabric study | 220 ms | Ease-out rotation using buttons, with pitch and yaw from viewport position and mouse movement. One rendering context and capped device pixel ratio. |

CSS uses the brand’s existing ease-out curve. The lookbook and primary navigation stay usable with static CSS. Reduced motion stops autoplay by default, removes motion transitions and leaves the craft photograph in place. The canvas is loaded on explicit request. It renders in response to resize, rotation, scrolling while visible, pointer movement or viewport re-entry and handles unavailable or lost graphics context by falling back to the photograph. Canvas observers, materials and renderer are cleaned up on unmount.

The fabric study is procedural and illustrates shape and texture. It does not describe the material composition of a product. Checkout and product purchase have no WebGL dependency.
