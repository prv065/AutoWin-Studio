FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml ./
RUN mvn dependency:go-offline -B
COPY src/ ./src/
RUN mvn package -DskipTests -B

FROM eclipse-temurin:17-jre-alpine AS runtime
RUN apk add --no-cache traceroute iputils whois bind-tools curl

RUN addgroup -g 1000 autowin && \
    adduser -D -u 1000 -G autowin autowin

WORKDIR /app
COPY --from=builder /app/target/autowin-studio-*.jar app.jar

RUN mkdir -p /data/license /data/uploads /data/clients /data/logs /data/backups /data/temp /data/config && \
    chown -R autowin:autowin /data /app

EXPOSE 8680 8681 8080 8081
VOLUME ["/data"]

ENV AUTOWIN_DATA_DIR=/data
ENV JAVA_OPTS="-Xms256m -Xmx512m"

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8680/actuator/health || exit 1

USER autowin
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
