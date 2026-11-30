# Deploy on Proxmox

This project runs as a Docker Compose service inside a Linux guest. Use a
dedicated VM rather than installing Docker on the Proxmox host.

## 1. Create a Proxmox VM

Create a Debian 13 VM with a bridged network interface. A reasonable starting
size is 2 vCPUs, 4 GB RAM, and 20 GB of disk. Give it a DHCP reservation or a
static address so its URL does not change.

## 2. Install Docker in the VM

Install Docker Engine and the Docker Compose plugin by following Docker's
[official Debian instructions](https://docs.docker.com/engine/install/debian/).
Then check the installation:

```bash
docker --version
docker compose version
```

## 3. Get the project onto the VM

Install Git, then clone your repository. Replace the placeholder with your
repository URL:

```bash
sudo apt update
sudo apt install -y git
git clone <repository-url> adventskalender
cd adventskalender
```

Create the deployment environment file:

```bash
cp .env.example .env
nano .env
```

Set the public port:

```dotenv
APP_PORT=3000
```

Before building, set a unique non-empty password for each day in
`app/lib/dayPasswords.ts`. Empty entries keep their doors locked. Passwords are
checked server-side, and successful unlocks are stored in HTTP-only cookies.
Doors become clickable on their numbered date in the Europe/Berlin time zone;
the password is still required to open the quiz.
Do not publish configured passwords in a public repository. Use HTTPS when
exposing password entry outside a trusted local network.Xnv8ibWFxmzDea4

Create the persistent directory used by the overall scoreboard:

```bash
mkdir -p data
sudo chown 1000:1000 data
```

The container runs as the `node` user (UID 1000), so it needs write access to
this directory. The SQLite database is created automatically at
`data/scoreboard.sqlite` after the first completed match. Keep this directory
when updating or recreating the container; it contains the match history and
overall rankings.

## 4. Build and start the app

From the project directory:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Stop following the logs with `Ctrl+C`; the service keeps running. Test inside
the VM:

```bash
curl -I http://127.0.0.1:3000
```

Open `http://<VM-IP>:3000` from a device on your network, substituting the
VM's IP address. The overall scoreboard is available from the main page or at
`http://<VM-IP>:3000/scoreboard`. If you use a firewall, allow TCP port 3000
from the intended network.

## 5. Optional: publish it securely

For access from outside your home network, put a reverse proxy such as Caddy,
Nginx, or Traefik in front of this service and configure HTTPS. Do not expose
the Next.js port directly to the public internet. Restrict Proxmox and SSH
management access separately. Match submissions are not authenticated, so
keep the app on a trusted network; add authentication and rate limiting before
making it publicly writable.

## Updating and stopping

Pull code changes and rebuild the service:

```bash
git pull
docker compose up -d --build
```

To stop and remove the container:

```bash
docker compose down
```

The `data/` directory remains on the VM when you stop or remove the container.
For a consistent backup, stop the app, copy the entire directory to a safe
location, then start the app again:

```bash
docker compose stop app
cp -a data /path/to/backup/scoreboard-data
docker compose start app
```

Do not delete `data/` when updating the project; it contains the saved matches.
