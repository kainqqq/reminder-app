import { Status } from "./status.model";

export class Reminder {

    constructor(
        public id: number,
        public shortDescription: string,
        public fullDescription: string,
        public creationDate: Date,
        public completionDate: Date,
        public status: Status
    ) {}

    clone(): Reminder {
        return new Reminder(
          this.id,
          this.shortDescription,
          this.fullDescription,
          new Date(this.creationDate),
          new Date(this.completionDate),
          { ...this.status } // поверхностная копия статуса
        );
      }


}