# usage: owner.sh <OUT of sheet.mjs and motion.mjs> <dest dir>: the owner's sheets of round 3, French captions
set -euo pipefail
R=$1 D=$2 HERE=$(cd "$(dirname "$0")" && pwd)
F=${FONT:-$(find "$HERE/../../../ui/fonts" -name '*.ttf' | sort | head -1)}
G=$HERE/../ingame/images T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$D"
bar() { magick -size "1900x$2" xc:'#1c1f24' -font "$F" -fill "$4" -pointsize "$3" -gravity west -annotate +30+0 "$1" "$T/$5.png"; }
label() { magick "$1" -resize "${4:-950}x" -font "$F" -pointsize 30 -fill white -undercolor '#1c1f24d0' -gravity northwest -annotate +16+14 " $2 " "$T/$3.png"; }
pairs() { # out title then name|caption
  local out=$1 rows=() i=0; bar "$2" 90 44 white head; bar "À gauche : tour 2. À droite : maintenant." 56 26 '#c9ced6' sub; shift 2
  for c in "$@"; do label "$R/r2/near/${c%%|*}.png" "${c#*|}, avant" l; label "$R/r3/near/${c%%|*}.png" "Après" r; magick "$T/l.png" "$T/r.png" +append "$T/p$i.png"; rows+=("$T/p$i.png"); i=$((i + 1)); done
  magick "$T/head.png" "$T/sub.png" "${rows[@]}" -append -quality 90 "$D/$out.jpg"
}
pairs 1-gros-plans-a "Les blocs de près (1 sur 2)" "casing|Coque" "item_in|Objets, entrée" "item_out|Objets, sortie" "fluid_in|Fluide, entrée" "fluid_out|Fluide, sortie"
pairs 2-gros-plans-b "Les blocs de près (2 sur 2)" "energy_in|Énergie" "kinetic_in|Rotation" "firebox|Foyer" "smelter_controller|Contrôleur du four" "assembler_controller|Contrôleur de l'atelier"
bar "Le mur de coques, 5 x 5" 90 44 white head; bar "En haut de près, en bas à 20 blocs. À gauche : tour 2. À droite : maintenant." 56 26 '#c9ced6' sub
magick "$T/head.png" "$T/sub.png" \( "$R/r2/big.png" "$R/r3/big.png" +append \) \( "$R/r2/far.png" "$R/r3/far.png" +append \) -append -quality 91 "$D/3-mur.jpg"
bar "Les deux machines, avant le clic" 90 44 white head; bar "Le four posé, à côté du four terminé" 56 28 white b1; bar "Tour 2, pour comparer" 56 28 white b2
magick "$T/head.png" "$R/r3/machines.png" "$T/b1.png" \( "$R/r3/formed.png" -resize 1900x \) "$T/b2.png" "$R/r2/machines.png" -append -quality 91 "$D/4-machines.jpg"
bar "Dans le vrai jeu" 90 44 white head; bar "Captures du jeu, sans retouche" 56 26 '#c9ced6' sub
magick "$T/head.png" "$T/sub.png" \( "$G/hand_blocks_set.png" -resize 1900x \) \( "$G/hand_blocks_close.png" -resize 1900x \) \( "$G/hand_blocks_gear_00.png" "$G/hand_blocks_firebox_00.png" +append -resize 1900x \) -append -quality 91 "$D/5-dans-le-jeu.jpg"
game() { local f=(); mapfile -t f < <(ls "$G/$1"_[0-9]*.png | sort -V | head -"$3"); magick -delay 10 -loop 0 "${f[@]}" -gravity center -crop 46%x82%+0+0 +repage -resize 520x -layers Optimize "$D/$2.gif"; }
game hand_blocks_gear jeu-engrenage "${GEAR_FRAMES:-40}"; game hand_blocks_firebox jeu-foyer 25; game hand_blocks_rollers jeu-rouleaux 41
cp "$R/motion/fluid_out.gif" "$D/apercu-robinet.gif"; cp "$R/motion/smelter_controller.gif" "$D/apercu-aiguille.gif"
