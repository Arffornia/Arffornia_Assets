# Engineer's Hard Hat (head): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | head, follows the head part; root `head_root` at the neck pivot [0, 24, 0] |
| Envelope | shell 1 px outside the head (x, z within ±5), brim to ±6.5 (a 1.5 px lip past the shell, P2 review), visor, lamp and goggles to z -7, ridge top at y 37 (5 px above the head) |
| Helmet | `hide`: the shell sits where a helmet's 1 px layer is |
| Face | the brim is at y 30, the walls start at y 31: the eyes-to-chin zone (y 24-30) stays clear |
| Shape | 4 px walls, a cap 1 px in, a 2 px ridge front to back (P1 review: the crossed-box steps read as jagged ledges); the lamp (3x3, 1 px proud) and the goggles (3x2 each) sit on the front inside the shell's width, the lamp flush with the brim's front edge |
| Motion | `idle` 4 s: the goggles are nudged up 18° (eased over 0.35 s), hold, drop back with a 3° bounce and rest half the loop (hinge on the strap line at the front wall, revolute x ±20°). The lamp lens is the only glow |
| Dangles | none |
| Fit warning kept | with arms raised straight up (`arms_up`) the brim sides touch the arms by about 1 px; vanilla parts clip there too, and a 1.5 px lip is what makes the brim read past the shell (P2 review) |

Checks: pass 1 failures were a hinge pivot in the air (now on the clip), the brim leaving the envelope (now z -7) and
the lamp and goggles fusing into one brass bar (lamp housing is gunmetal, goggles 3 px wide with a 1 px gap).
Review pass 1 (5/10): the shell read as stacked bricks and the per-face shading as mottling. The shell is now flat
height bands with crossed-box corners. Pass 2 (5/10): a hazard sticker read as a broken texture; removed, the strap
is a clean 2-row gunmetal band with a brass buckle at the back.
