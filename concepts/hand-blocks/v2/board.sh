# usage: board.sh <out dir> <take>: one unnamed judging board, close-ups first
D=$1/$2
magick \( $D/close.png -resize 1900x \) \( \( $D/wall.png -resize x560 \) \( $D/built.png -resize x560 -gravity center -crop 1068x560+0+0 +repage \) +append -resize 1900x \) -append -quality 92 $D/board.jpg
