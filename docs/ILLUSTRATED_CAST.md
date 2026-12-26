# Illustrated cast

The chart films draw marks. A case at the level of a public scrollytelling piece draws **a picture for every row**, then moves those pictures.

`src/lib/illustrated/cast.ts` is that binding.

| Piece | Role |
|-------|------|
| `CastMember` | One row: an id, a drawing name, and fields. |
| `regroupPose` | Scroll (`0`–`1`) drives that drawing from a stable road lane into the column its field names. |
| `shareOf` / `percentOf` | A plate or a lane label may only state a share the rows add up to. 18 of 36 is 50. |
| `columnCenter` | Where a packed column sits. The cars and the lane label use the same center. |
| `DrawnCar` | One illustration. Paint is identity. `age` dulls the body and, past half worn, puts a rust panel on the nose. `fuel` changes the silhouette: a black tail, a green roof, or a pale rear panel (`car-parts.ts`). |
| `CastStage` | Sticky stage. Instances the drawing once per row. Optional `focus` holds the camera on one row, then pulls back. |
| `cameraFrame` | Pure camera. Progress 0 centers that drawing. By `until`, the transform is identity. |

The lab is `/lab/cast`. Thirty-six illustrative rows, not a city census. Petrol is 18/36 of that sample because that is how the table is written.

What this is not yet: a hand-drawn character system, a second published story, or a replacement for the rate, cut-off, or grid films. Those stay as they are. The next illustration is a better drawing registered the same way, not a new chart.
