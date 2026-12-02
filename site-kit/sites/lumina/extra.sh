#!/bin/sh
set -e
cd /tmp && rm -rf mpx && mkdir mpx && cd mpx
npm pack @mediapipe/face_mesh@0.4.1633559619 @mediapipe/selfie_segmentation@0.1.1675465747 >/dev/null 2>&1
for t in *.tgz; do mkdir -p "${t%.tgz}" && tar xzf "$t" -C "${t%.tgz}"; done
cd - >/dev/null
