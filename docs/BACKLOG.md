# Backlog

## Floor in Fluttershy house — rewritten to horizontal plank rows
- Status: done (pending visual confirmation by user).
- Previous issue: floor tiles read as 3D blocks/side faces (brown triangles/wedges between tiles); a semi-transparent rectangle/shadow was visible under the rug.
- Fix: `HouseFloor.js` `paintPlanks` now draws each perspective row as one full-width horizontal wooden plank strip (no vertical seams, no tiles, no bevels/facets). Horizontal seams between rows are thin and in tone with the wood. Wood palette, perspective (VX=640, VY=floorY-470, SPAN=470, W=1280), H=2000, zoom-fix, rug, walls, windows, ceiling, door preserved.
- Shadow under rug: removed all rectangular/substrate sources in `paintRug` (no shadowBlur/shadowColor/shadowOffset) and kept only the rug's own shading (cloth gradient clipped to rug shape). Cache key bumped to `geom7`, then `geom8` after transparent-margin fix, then `geom9` after replacing full-canvas pink fill with an oval underlay.
- Residual pink rectangle: filling the whole flat rug canvas with `#ffb8d9` made the trapezoid corners pink. Fixed by filling only an oval underlay (`rx+8`, `ry+8` over the main ellipse, i.e. `rw/2+2`, `rh/2+2`) in `paintRugFlat`; transparent corners now show the floor, while the ~6px ellipse margins stay pink. Cloth gradient is now clipped to the projected rug oval instead of the trapezoid, so no translucent trapezoid halo remains. Rug shape, border and pattern preserved.
- Residual translucent strip: transparent margins of the flat rug ellipse (~6px) showed the dark AO gradients through the trapezoid clip. Fixed by filling the flat rug canvas background with the rug base colour (`#ffb8d9`) in `paintRugFlat`, so gaps read as rug instead of dark floor.
- Tried/removed: shadow block in `paintRug` (shadowBlur=14), brick-bond row offset (`off`), tile bevel/facet strokes, vertical seam strokes, rug substrate shadow.
- Scope: only `HouseFloor.js` and `InteriorRenderer.js` (fluttershy). Other houses, palace, castle, world, zoom, menus, seasons, effects, wardrobe, minimap untouched.
- If visual issues remain: revert to HEAD `4778510` and revisit on Powerful.