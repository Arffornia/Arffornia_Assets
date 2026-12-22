# usage: flat.sh <out dir>: contact sheet of the flat 16x16 drawings of each direction, enlarged
for f in pierre blindage exo ceramique; do T=$1/$f/assets/arffornia/textures/block; magick montage $T/{item_in_all,item_out_all,fluid_in_all,fluid_out_all,energy_in_all,kinetic_in_end,kinetic_in_side,firebox_side,smelter_controller_north,assembler_controller_north,tank_controller_north,kiln_controller_north}.png $T/casing/ssss.png -filter point -resize 144x144 -tile 13x1 -geometry +4+4 $1/flat_$f.png; done
magick $1/flat_{pierre,blindage,exo,ceramique}.png -append $1/flat.png
