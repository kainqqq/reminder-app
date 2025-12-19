export class Status {
    constructor(public name: string){}
}

export const statuses: Status[] = [
    new Status('Новый'),
    new Status('Запланирован'),
    new Status('Исполнен'),
    new Status('Просрочен')
]
    
