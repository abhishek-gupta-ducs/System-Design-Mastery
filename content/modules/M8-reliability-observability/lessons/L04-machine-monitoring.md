---
id: M8-L04
title: Machine Monitoring
module: M8-reliability-observability
clips: ["41-machine-monitoring"]
---

# Machine Monitoring

## Learning goals

- Apply **USE** (Utilization, Saturation, Errors) to hosts and data nodes.
- Monitor CPU, memory, disk, and network as **capacity** signals, not primary user SLOs.
- Set **threshold alerts** per resource, as in the video, and refine them with duration and saturation.
- Relate machine metrics to **noisy neighbor**, OOM kills, and disk full failures.
- Know what to watch in containers vs bare metal vs managed cloud services.

## Core concepts

Machine (infrastructure) monitoring tells you whether the **platform** under your apps has headroom. It complements API RED metrics: users feel latency when CPUs saturate or disks stall even if your code path is "correct."

```mermaid
flowchart TB
  subgraph host [Host / VM / Node]
    CPU[CPU utilization]
    Mem[Memory + swap]
    Disk[Disk space + IOPS + latency]
    Net[Network throughput + drops]
  end
  host --> Agent[node exporter / agent]
  Agent --> TS[Time series DB]
  TS --> Cap[Capacity planning]
  TS --> Run[Runbooks: scale out]
```

### From the video: threshold alerts on four resources

The instructor keeps machine monitoring simple. Here "machine" means the **hardware**, and you watch how much of each resource an operation consumes:

| Resource | Video's example | Action |
|----------|-----------------|--------|
| **CPU usage** | Alert at **~75%** (pick 70-90% to suit your system) | Investigate or scale before it saturates |
| **Memory usage** | Alert at **~90%** used | Scale the system or check whether an error (for example, a leak) is causing it |
| **Disk I/O** | Set a limit | Alert when exceeded |
| **Network I/O** | Set a limit | Alert when exceeded |

The pattern is the same for every resource: **set a limit, and alert when it is crossed**, so someone can react **before** users notice.

> Notes:
> - The video says that at 90% memory "the database will not be able to hold more values." That mixes up **RAM** with **disk storage**. High memory use causes cache eviction, swapping, GC pressure, or OOM kills, while **disk space** used is a separate metric that decides whether the DB can store more data. Monitor both.
> - Raw thresholds are a good start. In production, alert on **sustained** breaches (for example, "> 75% for 10 min") and pair them with app symptoms to avoid noisy pages. The USE method below adds **saturation**, which predicts trouble better than utilization alone.

### USE method

| Resource | Utilization | Saturation | Errors |
|----------|-------------|------------|--------|
| **CPU** | % busy | run queue length, throttling (containers) | - |
| **Memory** | used / total | major page faults, OOM risk | OOM kills |
| **Disk** | % capacity used | I/O wait, queue depth | read/write errors, SMART |
| **Network** | bandwidth % of link | retransmits, buffer drops | interface errors |

**Utilization** answers "how busy?" **Saturation** answers "how much extra work is queued?" High utilization with low saturation can be fine, but high saturation predicts **tail latency** growth.

### Containers and Kubernetes

- **CPU limits** → throttling before 100% "utilization" on node charts, so watch `container_cpu_cfs_throttled_seconds`.
- **Memory limits** → hard kill at limit, so prefer requests/limits aligned with JVM/Go heap behavior.
- **Ephemeral disk**: log rotation and crash dumps fill volumes, so alert at 80% full.
- **Node pressure**: `DiskPressure`, `MemoryPressure` evict pods, and cluster autoscaler lags cause **pending pods**.

### What to page vs ticket

| Signal | Typical response |
|--------|------------------|
| Disk > 85% on DB node | Page: imminent write failure |
| CPU 70% sustained | Ticket: scale plan |
| Memory climbing 7d leak | Ticket: investigate |
| Network drops spike | Page if correlated with user errors |

Machine alerts work best **combined** with app symptoms: CPU alone is noisy, but CPU + rising p99 + queue depth is actionable.

## Worked example

Alien Bank's ledger DB VM shows **disk utilization 92%** and **write latency saturation** climbing. API monitors still green briefly because cache absorbs reads. The capacity ticket was missed, so an overnight batch job fills WAL volume → **failure** as commits block. Fix: expand volume, archive cold data, alert on **disk free** and **iowait** with lower thresholds than CPU.

On Kubernetes payment pods, **memory working set** approaches limit. The node has headroom but pods restart with OOM. Fix requests/limits and heap tuning, not "add more nodes."

## Trade-offs

| Choice | Benefit | Risk |
|--------|---------|------|
| Heavy machine paging | Early infra warning | Alert fatigue divorced from users |
| Only app-level SLOs | User-centric | Miss disk-full class faults |
| Shared hosts | Cost | Noisy neighbor saturation |
| Dedicated DB metal | Stable I/O | Slower elastic scale |

For **managed** databases (RDS, Cloud SQL), watch provider metrics (free storage, replica lag). You may not SSH to machines, but **machine-level concepts** still apply.

## In interviews / at work

Mention USE alongside RED: "I alert on API 5xx and p99, but capacity dashboards track disk free, replication lag, and CPU throttling so we scale before brownouts."

Automate **capacity reviews** quarterly: peak QPS vs CPU, data growth vs disk, connection limits vs max_connections.

## Key takeaways

- Video baseline: threshold alerts on CPU (~75%), memory (~90%), disk I/O, and network I/O. Make them sustained-duration alerts and keep RAM separate from disk space.
- USE on CPU, memory, disk, and network predicts platform-induced failures.
- Saturation metrics explain tail latency better than average utilization alone.
- Container limits create failure modes invisible on node-level averages.
- Correlate machine signals with API RED during incidents, since neither alone is sufficient.