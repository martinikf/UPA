$version = "1.0.2"
docker build -t pupa:$version .
docker save pupa:$version -o pupa_$version.tar