# bash finish.sh NAME : timing, full render, sound, opener, encode, checks
set -e; cd "$(dirname "$0")/.."; T=$PWD/../../cartoon/tools; python3 common/partial.py $1; python3 common/timing.py $1 | head -1; python3 common/build.py $1; python3 $T/timeline.py $1 | tail -1
rm -rf $1/frames $1/logs; bash $T/render.sh $1 | grep -v 404; (cd $1; python3 audio.py .; python3 $T/opener.py .; bash $T/finish.sh . 2>&1 | grep -v "agent-proxy"; ffmpeg -v error -i out/reel.mp4 -vf "fps=2,scale=216:-1,tile=14x6" -frames:v 1 -y qa.jpg)
