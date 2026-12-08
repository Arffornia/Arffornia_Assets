# Engineer's Hard Hat (head): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | head, follows the head part; root `head_root` at the neck pivot [0, 24, 0] |
| Envelope | shell 1 px outside the head (x, z within ±5), brim to ±5.5, visor, lamp and goggles to z -7, ridge top at y 38 (6 px above the head) |
| Helmet | `hide`: the shell sits where a helmet's 1 px layer is |
| Face | the brim is at y 30, the walls start at y 31: the eyes-to-chin zone (y 24-30) stays clear |
| Shape | walls, then a cap and a crown each made of two crossed boxes, so the corners step in and the shell reads round; a 2 px ridge front to back |
| Motion | `idle` 6 s: the goggles tip up 10° and settle (hinge on the strap clips, revolute x ±14°). The lamp lens is the only glow |
| Dangles | none |

Checks: pass 1 failures were a hinge pivot in the air (now on the clip), the brim leaving the envelope (now z -7) and
the lamp and goggles fusing into one brass bar (lamp housing is gunmetal, goggles 3 px wide with a 1 px gap).
Review pass 1 (5/10): the shell read as stacked bricks and the per-face shading as mottling. The shell is now flat
height bands with crossed-box corners. Pass 2 (5/10): a hazard sticker read as a broken texture; removed, the strap
is a clean 2-row gunmetal band with a brass buckle at the back.
