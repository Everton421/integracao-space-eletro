export class Delay{
    static execute(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));

    }
}