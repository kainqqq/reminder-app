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

}