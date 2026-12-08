#!/bin/bash
# 교대하는우리 알림 서버 설치 (Google Cloud Shell 에서 실행)
set -e
PROJECT=callender-946c7
cd "$(dirname "$0")"

echo "1/3 데이터베이스 위치 확인 중..."
LOC=$(gcloud firestore databases describe --database='(default)' --project "$PROJECT" --format='value(locationId)')
case "$LOC" in
  nam5|nam7) REGION=us-central1 ;;
  eur3) REGION=europe-west1 ;;
  "") echo "데이터베이스 위치를 찾지 못했어요."; exit 1 ;;
  *) REGION="$LOC" ;;
esac
echo "   데이터베이스 위치: $LOC  →  알림 서버 위치: $REGION"
sed -i "s/__REGION__/$REGION/" functions/index.js

echo "   알림 서버에 필요한 권한 주는 중..."
NUM=$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')
gcloud services enable cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com eventarc.googleapis.com pubsub.googleapis.com cloudscheduler.googleapis.com secretmanager.googleapis.com --project "$PROJECT" -q
bind(){ gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$1" --role="$2" --condition=None -q >/dev/null && echo "   권한 OK: $2"; }
bind "service-$NUM@gcp-sa-pubsub.iam.gserviceaccount.com" roles/iam.serviceAccountTokenCreator
bind "$NUM-compute@developer.gserviceaccount.com" roles/run.invoker
bind "$NUM-compute@developer.gserviceaccount.com" roles/eventarc.eventReceiver

if ! gcloud secrets describe GH_TOKEN --project "$PROJECT" >/dev/null 2>&1; then
  echo ""
  echo "★ 릴스 알람용 GitHub 토큰을 넣어 주세요. (붙여 넣어도 화면에 안 보여요. 붙여 넣고 Enter)"
  firebase functions:secrets:set GH_TOKEN --project "$PROJECT"
fi

echo "2/3 필요한 파일 받는 중... (1~2분)"
(cd functions && npm install --no-audit --no-fund --loglevel=error)

echo "3/3 알림 서버 올리는 중... (3~5분)"
if ! firebase deploy --only functions --project "$PROJECT" --force; then
  echo "처음 설치할 때는 권한 준비 때문에 한 번 실패할 수 있어요. 2분 뒤 다시 시도합니다..."
  sleep 120
  firebase deploy --only functions --project "$PROJECT" --force
fi
echo ""
echo "===== 설치 완료 ====="
