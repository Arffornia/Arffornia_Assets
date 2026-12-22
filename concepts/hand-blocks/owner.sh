# usage: owner.sh <renders dir> <dest dir>: the owner's sheets, French captions. Needs a full `node sheet.mjs all` first.
set -euo pipefail
R=$1 D=$2 HERE=$(cd "$(dirname "$0")" && pwd)
F=${FONT:-$(find "$HERE/../../ui/fonts" -name '*.ttf' | sort | head -1)}
mkdir -p "$D"
bar() { magick -size 1900x"$2" xc:'#1c1f24' -font "$F" -fill "$4" -pointsize "$3" -gravity west -annotate +30+0 "$1" miff:-; }
labels() { # set.png with a name under each block
  magick "$1" -font "$F" -pointsize 22 -fill white -undercolor '#1c1f24d0' -gravity northwest \
    -annotate +318+505 ' Coque ' -annotate +538+525 ' Fluide : sortie ' -annotate +818+545 ' Fluide : entrée ' -annotate +1120+565 ' Objets : sortie ' -annotate +1430+590 ' Objets : entrée ' \
    -annotate +455+120 ' Énergie ' -annotate +680+127 ' Rotation ' -annotate +920+134 ' Foyer ' -annotate +1130+141 ' Contrôleur atelier ' -annotate +1430+148 ' Contrôleur four ' miff:-
}
sheet() { # id title line file
  local S=$R/$1
  magick <(bar "$2" 90 44 white) <(bar "$3" 56 25 '#c9ced6') \
    <(magick "$S/scene.png" -resize 1900x miff:-) \
    <(bar "Tous les blocs de la démo. Flèche vers le bas dans un trou sombre : entrée. Flèche vers le haut sur une plaque claire : sortie" 56 28 white) <(labels "$S/set.png") \
    <(bar "À hauteur de joueur, machines pas encore formées" 56 28 white) <(magick "$S/front.png" -resize 1900x -gravity center -crop 1900x760+0+20 +repage miff:-) \
    <(bar "Avant et après le clic : les blocs posés, puis la machine formée" 56 28 white) "$S/formed.png" \
    <(bar "Les coques se rejoignent en un seul mur. Variantes pour les machines suivantes" 56 28 white) <(magick "$S/wall.png" -resize 1900x miff:-) \
    <(bar "Ce que voit un joueur daltonien (simulation)" 56 28 white) "$S/set_cvd.png" \
    -append -quality 90 "$D/$4.jpg"
}
sheet exo "A. L'ossature (recommandée)" "Une cage de métal autour de panneaux cuivrés sombres. Un levier à poignée orange sur le bloc à cliquer." A-ossature
sheet blindage "B. Le blindage" "Des plaques d'acier rivetées. Une plaque de couleur par type de prise : orange, bleu, jaune." B-blindage
half() { magick "$R/$1/scene.png" -resize 950x -font "$F" -pointsize 26 -fill white -undercolor '#1c1f24d0' -gravity northwest -annotate +16+14 " $2 " miff:-; }
magick <(bar "Blocs de machines : aujourd'hui et les quatre pistes" 90 44 white) \
  <(magick "$R/current/scene.png" -resize 1900x -gravity center -crop 1900x800+0+40 +repage -font "$F" -pointsize 30 -fill white -undercolor '#1c1f24d0' -gravity northwest -annotate +20+20 " Aujourd'hui " miff:-) \
  <(magick <(half exo "A. L'ossature (recommandée)") <(half blindage "B. Le blindage") +append miff:-) \
  <(magick <(half ceramique "Écartée : céramique blanche") <(half pierre "Écartée : pierre taillée") +append miff:-) \
  -append -quality 90 "$D/0-comparaison.jpg"
magick <(bar "Piste A : avec ou sans flèches sur les prises" 90 44 white) \
  <(bar "Avec. Flèche vers le bas, ça entre ; flèche vers le haut, ça sort" 56 28 white) <(labels "$R/exo/set.png") \
  <(bar "Sans. Trou sombre : ça entre. Plaque claire qui dépasse : ça sort" 56 28 white) <(labels "$R/exo_plain/set.png") \
  -append -quality 90 "$D/C-fleches.jpg"
