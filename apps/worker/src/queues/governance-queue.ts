export interface QueuedGovernanceTask {
  readonly id: string;
  readonly jobName: string;
  readonly enqueuedAt: string;
}

export class GovernanceJobQueue {
  private readonly items: QueuedGovernanceTask[] = [];

  public enqueue(jobName: string): QueuedGovernanceTask {
    const task: QueuedGovernanceTask = {
      id: `job_${Date.now()}_${this.items.length + 1}`,
      jobName,
      enqueuedAt: new Date().toISOString(),
    };
    this.items.push(task);
    return task;
  }

  public drain(): readonly QueuedGovernanceTask[] {
    return this.items.splice(0, this.items.length);
  }
}
