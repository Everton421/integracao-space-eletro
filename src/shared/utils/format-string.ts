export class FormatString{

    static formatDescription(descricao: string): string {
        return descricao.replace(/[\\\|/"'″]/g, '');
      }
}

