# usage: owner.sh <out dir holding exo and mecanique> <dest dir>: the owner's sheets of round 2, French captions
set -euo pipefail
R=$1 D=$2 HERE=$(cd "$(dirname "$0")" && pwd)
F=${FONT:-$(find "$HERE/../../../ui/fonts" -name '*.ttf' | sort | head -1)}
N=$R/mecanique O=$R/exo G=$HERE/../ingame/images T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$D"
bar() { magick -size "${5:-1900}x$2" xc:'#1c1f24' -font "$F" -fill "$4" -pointsize "$3" -gravity west -annotate +30+0 "$1" "$T/$6.png"; }
tile() { magick "$1/near/$2.png" -resize 633x -font "$F" -pointsize 28 -fill white -undercolor '#1c1f24d0' -gravity northwest -annotate +14+12 " $3 " "$T/$4.png"; }
close() { # dest title line  then triplets model|caption
  local out=$1; bar "$2" 90 44 white 1899 head; bar "$3" 56 25 '#c9ced6' 1899 sub; shift 3; local i=0 rows=()
  for c in "$@"; do tile "$N" "${c%%|*}" "${c#*|}" "t$i"; i=$((i + 1)); done
  for ((k = 0; k < i; k += 3)); do magick "$T/t$k.png" "$T/t$((k + 1)).png" "$T/t$((k + 2)).png" +append "$T/row$k.png"; rows+=("$T/row$k.png"); done
  magick "$T/head.png" "$T/sub.png" "${rows[@]}" -append -quality 91 "$D/$out.jpg"
}
close 1-gros-plans "Les blocs de près" "Bleu : ça entre. Orange : ça sort. La forme dit quoi. Aucune flèche." \
  "item_in|Objets : entrée, tapis à rouleaux" "item_out|Objets : sortie, toboggan" "casing|Coque : tôle, sangle, rivets" \
  "fluid_in|Fluide : entrée, bride de tuyau" "fluid_out|Fluide : sortie, robinet" "energy_in|Énergie : isolateurs, cuivre" \
  "kinetic_in|Rotation : engrenage et arbre" "firebox|Foyer : porte ouverte, braises" "smelter_controller|Contrôleur du four"
pair() { magick "$1" -resize 950x -font "$F" -pointsize 28 -fill white -undercolor '#1c1f24d0' -gravity northwest -annotate +14+12 " $2 " "$T/$3.png"; }
bar "Avant, après : ta base A à gauche, la nouvelle version à droite" 90 44 white 1900 head
for k in machines wall; do pair "$O/$k.png" "A, notée 5 à 6" a$k; pair "$N/$k.png" "Nouvelle version" b$k; magick "$T/a$k.png" "$T/b$k.png" +append "$T/p$k.png"; done
i=0; for k in item_in item_out fluid_in smelter_controller; do for s in "$O" "$N"; do magick "$s/near/$k.png" -resize 475x "$T/q$i.png"; i=$((i + 1)); done; done
magick "$T/head.png" "$T/pmachines.png" "$T/pwall.png" \( "$T"/q[0-3].png +append \) \( "$T"/q[4-7].png +append \) -append -quality 91 "$D/2-avant-apres.jpg"
bar "Sur les machines, avant le clic" 90 44 white 1900 head; bar "Le four posé, à côté du four terminé" 56 28 white 1900 b1; bar "Ce que voit un joueur daltonien (simulation) : bleu contre jaune, le sens reste lisible" 56 28 white 1900 b2
magick "$N/formed.png" -resize 1900x "$T/formed.png"
magick "$T/head.png" "$N/machines.png" "$T/b1.png" "$T/formed.png" "$T/b2.png" "$N/set_cvd.png" -append -quality 91 "$D/3-machines.jpg"
bar "Dans le vrai jeu : les coques et l'entrée d'objets" 90 44 white 1600 head; bar "Capture du jeu, essai technique. Les autres blocs n'y sont pas encore" 56 25 '#c9ced6' 1600 sub
magick "$G/hand_blocks_close.png" -crop 420x300+600+330 +repage -filter point -resize 1600x "$T/zoom.png"
magick "$T/head.png" "$T/sub.png" "$G/hand_blocks_close.png" "$T/zoom.png" -append -quality 91 "$D/4-dans-le-jeu.jpg"
