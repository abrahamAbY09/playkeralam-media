# bash deliver.sh NAME FOLDER : copy the finished reel into the media repo, push, print its link
set -e; W=$(cd "$(dirname "$0")/.." && pwd); M=/home/claude/abrahamaby09/playkeralam-media; F=$M/$2; mkdir -p $F /home/claude/reels
cp $W/$1/out/reel.mp4 $W/$1/out/cover.jpg $W/$1/out/caption.txt $W/$1/script.json $F/; rm -rf $M/2026-12-24-voices-in-progress/$1-src $M/2026-12-24-voices-in-progress/common; cp -r $W/$1/src $M/2026-12-24-voices-in-progress/$1-src; cp -r $W/common $M/2026-12-24-voices-in-progress/common; cp $W/$1/audio.py $M/2026-12-24-voices-in-progress/$1-src/ 
N=${2#2026-12-24-}; cp $W/$1/out/reel.mp4 /home/claude/reels/$N.mp4; cp $W/$1/out/caption.txt /home/claude/reels/$N-caption.txt
cd $M; git add -A 2026-12-24-voices-in-progress $2 automation/voice-cache automation/voice-usage.json; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$N (made 24 Dec 2026, not scheduled)

Co-Authored-By: Claude <noreply@anthropic.com>"; git push origin main 2>&1 | tail -1; echo "https://raw.githubusercontent.com/abrahamAbY09/playkeralam-media/$(git rev-parse HEAD)/$2/reel.mp4"
