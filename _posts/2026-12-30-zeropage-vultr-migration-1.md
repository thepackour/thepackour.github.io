---
title: 15만 원 넘는 서버비 반의반으로 줄이기
description: 비용 원인 파악 후 Vultr로 마이그레이션하기까지
categories: [Etc, ZeroPage]
tags: [AWS, Vultr, 서버 마이그레이션]
---

동아리 서버 마이그레이션을 올해 초부터 미루고 미루고 미루다가 학기 다 끝나서 착수하게 된 이야기

## 기존 서버 비용

![6/1 ~ 8/31 사용량 유형 기준. 사용량 유형 없음은 세금.](/assets/img/2026-12-30-zeropage-vultr-migration-1-cost1.png)

![9/1 ~ 11/30 사용량 유형 기준. 사용량 유형 없음은 세금.](/assets/img/2026-12-30-zeropage-vultr-migration-1-cost2.png)

주요 항목은 아래와 같았다. (하루 평균 비용)

- CPU 초과 사용료
  - 6월 초: 약 $0.7
  - 6월 30일, 7월 하순: $1 이상
  - **9월 5일 ~ 10월 중순: 약 $1.7**
- 인터넷 전송료
  - 6월 하반기: 합계 약 $6
  - 7월 하순: 합계 약 $7.5
  - **10월 12일 ~ 31일: $0.6 ~ $2.6**
  - 11월 18일 ~ 30일: $0.2 ~ $0.6

이유는 알 수 없지만 오하이오로 나가는 트래픽이 상당히 많았는데, 12월에 들어서 CPU 초과 사용료와 함께 거의 사라졌다. 11월 30일에 서버 관리자 중 한 분이 작업한 흔적이 있는데, 비용이 멈춘 시점과 거의 같다.

### 비용 주요 원인

사이트에 봇이 대량 접속하면서 CPU 사용량이 급증한 것으로 추측하고 있다. 실제로 12월 초 접속 기록을 보니 7일 동안 약 219만 건의 요청이 있었고, 그중 65%가 옛 위키로 몰렸다. 다만 비용은 이미 11월 30일에 멈춘 뒤였다. 그날 `robots.txt`를 한꺼번에 응답하는 `caddy-static` 컨테이너를 실행한 기록이 있지만, 그 후에도 요청이 많았으므로 이것 때문에 비용이 멈췄는지는 알 수 없다.

그러나 CPU 급증 외에도 AWS 서비스 자체가 너무 비싸기도 했다. 당시 EC2 사양인 t3.medium은 월에 약 $38이고, gp3 120GB EBS까지 붙이면 약 $11가 추가로 나온다. 즉, CPU 초과 사용료 없이도 매달 $50의 비용이 발생했다.

## 서버비 감축안

우선 다른 클라우드로 이전하기 전에 AWS 안에서 해결할 수 있는지 검토해보았다. AWS가 여러 기업에서 사용 중인 클라우드이다 보니 AWS를 계속 사용하는 것이 경험상으로도 좋다는 선배님의 조언이 있었기 때문이다.

아래는 AWS 안에서 생각해 본 감축안이다.

| 감축안 | 장점 | 단점 | 예상 비용 |
| --- | --- | --- | --- |
| t3.small로 전환 | EC2 비용이 약 $19로 감소 | 메모리가 2GB로 감소 | $30 |
| S3 도입 | 스냅샷 비용 감소 | 비용 감소 효과가 미미함 | $48 |
| **AWS Lightsail로 전환**  | EC2 + EBS 요금 대비 절반 이하로 감소, CPU 초과 요금이 없음 | 디스크가 80GB로 감소, 생각보다 별로라는 평가 | **$24** |

그러나 추가적인 논의를 거치면서 AWS를 떠날 합당한 이유가 제시되었다. 어차피 서버 보수 작업은 인수인계가 제대로 안 되고 있는 상황이고, 회장단 전원 혹은 ZP 회원들에게까지 작업을 맡길 게 아니라면 굳이 비용을 감수하면서까지 AWS에 남아있을 이유가 없다는 것이다.

따라서 다른 클라우드에서 비슷한 사양의 서버 비용을 비교해 보았다. (부가세 포함, $1 = 1,335원)

| 후보 | CPU | 메모리 | 디스크 | 전송량 | 월 요금 | 비고 |
| --- | --- | --- | --- | --- | --- | --- |
| Oracle Cloud 무료 (VM.Standard.A1.Flex) | 2 OCPU (ARM) | 12GB | 200GB | 10TB | 0원 | 사용률이 낮으면 회수될 수 있고, Mattermost 공식 이미지가 ARM을 지원하지 않음 |
| LightNode (Agency) | 2 vCPU | 4GB | 50GB | 2TB | 약 21,600원 ($14.7) | 디스크가 작고 이용자 평점이 낮음 |
| 에그호스팅 (미디엄) | 2 vCPU | 4GB | 50GB | 300GB | 26,400원 | 디스크가 작음 |
| iwinv 공유형 (vgna_4_n) | 4 vCPU (50%까지 사용) | 4GB | 50GB | 600GB | 26,400원 | 디스크가 작음 |
| **Vultr 일반 (vc2-2c-4gb)** | 2 vCPU | 4GB | 80GB | 3TB | **약 29,400원 ($20)** | 자동 백업 포함 시 약 35,200원 |
| 퓨쳐인프라 (Medium) | 4 vCPU | 4GB | 100GB | 1TB | 32,000원 | 백업 요금과 업체 안정성 확인 필요 |
| 카페24 (자이언트) | 비공개 | 4GB | 100GB | 1.2TB | 33,000원 | 설치비 22,000원 별도, 백업은 직접 |
| 카카오클라우드 (t1i.medium) | 2 vCPU | 4GB | 별도 | 30GB | 약 52,000원 + 디스크 | IP와 월 100GB 전송 포함 |
| NHN Cloud (m2.c2m4) | 2 vCPU | 4GB | 별도 | 1GB | 약 74,000원 + 디스크 | IP와 초과 전송료 별도 |
| 네이버 클라우드 (c2-g2-h100) | 2 vCPU | 4GB | 100GB | 20GB | 약 79,000원 | IP와 초과 전송료 별도 |
  
Vultr가 가장 합리적으로 판단되었고 논의 중에도 여러 차례 제안되어 최종적으로는 Vultr로 서버를 이전하기로 하였다.

참고로 컨테이너 서비스 + DB 조합도 생각해 보았으나, 컨테이너 서비스가 워낙 비싸서 대체로 비용이 오히려 더 증가하였다.

## 전환 과정

12월 30일 0:00 ~ 1:00을 점검 시간으로 잡고 미리 공지하였다.

### 사전 작업

기존 서버에서 옮겨야 하는 데이터를 체크해 보았다. 전체 사용량은 93G였고, Vultr에서 사용할 서버의 디스크 용량은 80G이므로 전부 옮길 수 없다.

용량이 큰 항목들을 추려보니 아래와 같았다.

```bash
24G   /data/html/moniwiki
22G   /home/ubuntu
4.8G  /var/lib/mysql
4.1G  /data/html/xpressengine
3.2G  /var/lib/mysql_11_4_20261023
2.6G  /data/html/mediawiki
2.3G  /data/html/mattermost
```

위키가 유난히 많은 용량을 차지해서 캐시를 제외하고 계산해보니 279M밖에 되지 않았다.

```sh
$ sudo du -sh --exclude=/data/html/moniwiki/data/cache /data/html/moniwiki
279M  /data/html/moniwiki
```

따라서 위키 캐시 약 24G는 옮길 필요가 없고, 이로 인해 새 서버에 충분히 데이터를 마이그레이션 할 수 있게 되었다.

다음으로는 Vultr 계정을 만들고 서버 인스턴스를 생성했다. 자동 백업을 켜고, SSH 키는 다른 서버 관리진들의 편의를 위해 기존 서버 키를 사용했다.

그리고 서버에 접속해서 도커를 설치했다. 다만 기존 서버에서 돌리고 있던 traefik 3.1이 지금 설치한 도커 29에서는 동작하지 않는 문제가 발생할 수 있으므로 도커가 받는 최소 API 버전을 낮춰두었다.

> 참고: https://community.traefik.io/t/traefik-stops-working-it-uses-old-api-version-1-24/29019

```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
printf '[Service]\nEnvironment="DOCKER_MIN_API_VERSION=1.24"\n' | sudo tee /etc/systemd/system/docker.service.d/min-api.conf
sudo systemctl daemon-reload
sudo systemctl restart docker
sudo usermod -aG docker "$USER"
```

그 다음 임시 키 `zp_copy`를 만들고, 기존 서버 IP와 임시 키를 새 서버에 지정해둔 뒤 파일 복사 함수를 하나 만들었다.

```bash
export OLD=ubuntu@기존서버IP
export KEY=$HOME/.ssh/zp_copy

sync_dir() { sudo rsync -aHAX --numeric-ids --delete --rsync-path='sudo rsync' "${@:2}" -e "ssh -i $KEY" "$OLD:$1/" "$1/"; }
```

이제 위에서 확인한 위키 캐시와 미사용 데이터를 제외한 모든 파일들을 새 서버로 복사하였다. 복사하는 데에 4분 36초가 걸렸다.

```bash
sudo mkdir -p /data/html

sync_dir /home/ubuntu/zeropage.org --exclude='/qa-rhymix-20261023'
sync_dir /data/html --exclude='/moniwiki/data/cache/*' --exclude='/mattermost2'
```

그리고 기존 서버의 도커 이미지를 압축하여 새 서버로 보낸 뒤 이미지가 잘 로드되었는지 확인한다.

```bash
ssh -i "$KEY" "$OLD" 'docker save $(docker ps --format "{% raw %}{{.Image}}{% endraw %}" | sort -u) | zstd -T1' | 
zstd -d | docker load

docker compose config --images 2>/dev/null | sort -u | while read -r i; do
  docker image inspect "$i" >/dev/null 2>&1 && echo "있음 $i" || echo "없음 $i"
done
```

새 서버에 없는 이미지가 3개 있었다.

```bash
...
없음 :latest
없음 mariadb:11.4.13@sha256:...
없음 phpmyadmin:5.2.3-apache@sha256:...
...
```

`:latest`는 이미지 이름이 없는데, `docker-compose.yml`을 확인해보니 GitHub Actions가 이미지 이름을 넣어주는 것으로 파악되었다. 따라서 `docker-compose.yml`에 이미지 이름 `ghcr.io/zeropage/cz_portal_be`를 직접 넣어서 해결했다.

`mariadb:11.4.13@sha256:...`, `phpmyadmin:5.2.3-apache@sha256:...`는 이름에서도 보이듯이 다이제스트(`@sha256:...`)가 붙어 있다.

다이제스트는 Docker Hub에서 내려 받을 때에만 붙고, `docker save`로 저장할 때에는 붙지 않는다. 즉, 새 서버에는 이미지가 잘 도착했는데, 기존 서버에는 다이제스트 정보가 있고, 새 서버에서는 없어서 "없음"으로 표시된 것이다. 

물론 `docker compose up -d`로 실행하면 `docker-compose.yml`에 적힌 다이제스트로 Docker Hub에서 이미지를 내려받으므로 실행은 할 수 있다. 하지만 원래 계획은 새로 내려받지 않는 것(`--pull never`)이었고, 이 옵션을 쓰면 새 서버에서 이미지를 찾지 못했을 때 바로 오류가 난다.

따라서 Docker Hub에서 새로 pull을 받아서 다이제스트 정보를 얻어 왔다.

그리고 새 서버가 기존 서버와 동일하게 응답하는지 확인하기 위해 미리 기존 서버에서 각 사이트의 응답을 저장했다.

```bash
cat > ~/check.sh <<'EOF'
ip=$1
BOT='Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)'
cd /home/ubuntu/zeropage.org
docker compose config 2>/dev/null | grep -oE '`[A-Za-z0-9.-]+\.[a-z]+`' | tr -d '`' | sort -u | while read -r h; do
  c() { curl -s -m 15 --resolve "$h:443:$ip" "$@" </dev/null; }
  code() { c -o /dev/null -w '%{http_code}' "$@"; }
  echo "$h 일반:$(code "https://$h/") 봇:$(code -A "$BOT" "https://$h/") robots:$(c "https://$h/robots.txt" | grep -ci disallow)"
done
EOF
bash ~/check.sh 기존서버IP | tee ~/before.txt
```

마지막으로 로컬 PC의 `hosts`를 수정하여 로컬에서만 사이트 도메인이 새 서버 IP로 가도록 설정해 두었다.

### 마이그레이션 작업

기존 서버에서 자동 배포 및 실행 중인 서비스를 모두 멈췄다. (0:00)

```bash
sudo systemctl stop 'actions.runner.*'
docker update --restart=no $(docker ps -q)    # 재부팅 시 다시 켜짐 방지
cd /home/ubuntu/zeropage.org
docker compose stop -t 120
docker ps
```

이유는 알 수 없지만 `cz_portal_be` 컨테이너가 종료 요청에 응답하지 않아, 120초가 지난 뒤 강제 종료되었다. (0:02)

아무튼 `docker ps`에서 아무것도 없음을 확인하고, 사전 작업 완료 후 점검 시각 전까지 추가로 변경된 파일들, 그리고 DB를 복사하였다.

```bash
sync_dir /home/ubuntu/zeropage.org --exclude='/qa-rhymix-20261023'
sync_dir /data/html --exclude='/moniwiki/data/cache/*' --exclude='/mattermost2'

for d in /var/lib/mysql_11_4_20261023 /var/lib/mysql2024 /var/lib/postgres_mattermost; do
  sync_dir "$d"
done
```

1분 19초 만에 복사 작업이 완료되었다. (0:04)

이후 새 서버에서 이미지로 컨테이너를 실행했다. (0:07)

```bash
docker compose up -d --pull never
```

컨테이너가 정상적으로 뜬 후에 새 서버의 응답을 받아 사전 작업 때 저장했던 응답과 일치함을 확인했다. (0:10)

```bash
bash ~/check.sh 127.0.0.1 | diff ~/before.txt - && echo 같음
```

그리고 직접 사이트가 잘 동작하는지, 데이터는 잘 받아오는지 빠르게 확인한 후, DNS를 변경하였다. cafe24는 TTL 설정이 없어서 IP만 바꿨다. (0:16)

마지막으로 라운지 사이트의 통합 로그인까지 정상적으로 동작하는지 확인하였다. (0:26)

그리고 점검 완료 공지를 올리며 마이그레이션을 마무리하였다. (0:29)

## 기대 효과 및 향후 계획

새 서버는 백업을 포함해도 기존 서버비 15만 원(6~11월 평균 17만 원)의 25%도 안 되는 3만 5천 원만 지불하면 된다. 새 서버에서도 사이트들이 정상적으로 돌아가고 있으므로 앞으로의 지출을 상당 부분 절약하게 될 것이다.

이제 남은 일은 사이트 개편, 그리고 작업 중 발견한 메일 시스템 오류 정도만 고치면 되겠다.
