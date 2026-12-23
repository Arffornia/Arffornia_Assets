# usage: board.sh <out dir> <direction>: one unnamed judging board per direction
D=$1/$2
magick \( $D/set.png -resize 1900x \) \( \( $D/scene.png -resize x534 \) \( $D/wall.png -gravity center -crop 1430x760+0+0 +repage -resize 951x534^ -gravity center -extent 951x534 \) +append -resize 1900x \) \( $D/formed.png -gravity north -crop 1900x500+0+0 +repage \) -append -quality 92 $D/board.jpg
