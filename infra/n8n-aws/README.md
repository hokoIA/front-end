# n8n na AWS — beta interna

Esta pasta descreve apenas a hospedagem do n8n. Frontend, Gateway e Analyze continuam em seus ambientes atuais.

## Arquitetura

- uma instancia EC2 Amazon Linux 2023;
- volume raiz gp3 criptografado;
- Elastic IP;
- portas publicas 80/443 para HTTPS;
- administracao por AWS Systems Manager, sem SSH e sem chave local;
- n8n e Caddy executados em containers Docker;
- SQLite e configuracao do n8n persistidos em `/opt/hoko-n8n/data`.

O CloudFormation cria somente a base de infraestrutura. A configuracao dos containers e a restauracao dos dados sao feitas depois que a instancia estiver registrada no SSM.

O endpoint preparado e `https://n8n.hokoainalytics.com`. O DNS deve possuir um registro `A` para o Elastic IP da pilha. O Caddy emite e renova o certificado automaticamente depois que esse apontamento estiver propagado.

As imagens ficam fixadas no `compose.yaml`; atualizacoes nao devem trocar `latest` silenciosamente. O arquivo `.env.secret` e os dados restaurados existem somente na instancia e nao fazem parte deste repositorio.

## Limites desta versao

- instancia unica e processo unico do n8n;
- sem queue mode, Redis, RDS, balanceador ou auto scaling;
- DNS e HTTPS dependem de um dominio apontado para o Elastic IP;
- backups recorrentes serao configurados depois da primeira restauracao validada.

O template nao contem credenciais, segredos, banco SQLite ou configuracao exportada do n8n.

## Pilha implantada

- conta: `hokoainalytics`;
- regiao: `us-east-1`;
- stack: `hoko-n8n-internal-beta`;
- dominio preparado: `n8n.hokoainalytics.com`;
- administracao da instancia: AWS Systems Manager Session Manager.

As saidas atuais da pilha, inclusive o Elastic IP, podem ser consultadas sem manter IDs duplicados neste documento:

```powershell
aws cloudformation describe-stacks `
  --profile hoko-n8n `
  --region us-east-1 `
  --stack-name hoko-n8n-internal-beta `
  --query "Stacks[0].Outputs" `
  --output table
```

Depois de alterar `compose.yaml` ou `Caddyfile`, enviar os arquivos pela sessao SSM e aplicar em `/opt/hoko-n8n`:

```bash
cd /opt/hoko-n8n
docker compose pull
docker compose up -d
docker compose ps
```

Nao copiar `.env.secret`, `config` ou `database.sqlite` para Git. Esses arquivos contêm material sensivel e permanecem somente no armazenamento operacional e nos backups criptografados.

## Corte do local para a AWS

Nunca manter a instancia local e a instancia AWS executando workflows simultaneamente. O corte deve seguir esta ordem:

1. parar o n8n local e impedir reinicio automatico;
2. gerar uma copia final dos dados locais se houve alteracao desde a migracao anterior;
3. restaurar a copia final em `/opt/hoko-n8n/data` com os containers remotos parados;
4. rotacionar o segredo compartilhado do n8n e atualizar o Gateway no mesmo corte;
5. apontar `n8n.hokoainalytics.com` para o Elastic IP da pilha;
6. iniciar `docker compose up -d` na EC2;
7. conferir HTTPS e os contratos internos antes de retirar a copia local.

Enquanto o n8n local estiver ativo, os containers da AWS devem permanecer em estado `Exited (0)`.
