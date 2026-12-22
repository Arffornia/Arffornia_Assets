# usage: board_full.sh <folder of one set> <out.jpg>: the ten blocks close up, a wall, both unformed machines
D=$1
magick \( $D/near/{item_in,item_out,fluid_in,fluid_out,energy_in}.png +append -resize 1900x \) \( $D/near/{kinetic_in,firebox,smelter_controller,assembler_controller,casing}.png +append -resize 1900x \) \( \( $D/wall.png -resize x500 \) \( $D/machines.png -resize x500 \) +append -resize 1900x \) -append -quality 92 $2
