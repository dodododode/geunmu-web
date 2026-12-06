#!/bin/bash
# 교대하는우리 app-ads.txt 사이트 올리기 (Google Cloud Shell 에서 실행)
set -e
PROJECT=callender-946c7
cd "$(dirname "$0")"
echo "1/2 호스팅 준비 중..."
gcloud services enable firebasehosting.googleapis.com --project "$PROJECT" -q
firebase hosting:sites:get "$PROJECT" --project "$PROJECT" >/dev/null 2>&1 || firebase hosting:sites:create "$PROJECT" --project "$PROJECT" || true
echo "2/2 올리는 중..."
firebase deploy --only hosting --project "$PROJECT"
echo ""
echo "===== 완료 ====="
echo "확인: https://$PROJECT.web.app/app-ads.txt"
