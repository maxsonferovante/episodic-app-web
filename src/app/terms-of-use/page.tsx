import type { Metadata } from "next"
import { Text } from "@chakra-ui/react"
import { LegalLayout, LegalSection } from "@/components/legal-layout"

export const metadata: Metadata = {
  title: "Termos de uso — Episodic",
  description: "Termos que regem o uso do Episodic.",
}

export default function TermsOfUsePage() {
  return (
    <LegalLayout title="Termos de uso" updatedAt="14 de setembro de 2026">
      <LegalSection title="Aceitação destes termos">
        <Text>
          Ao acessar ou usar o Episodic (o &quot;Serviço&quot;), você concorda com estes Termos de Uso.
          Se não concordar, não utilize o Serviço.
        </Text>
      </LegalSection>

      <LegalSection title="O serviço">
        <Text>
          O Episodic é uma ferramenta pessoal para acompanhar as séries que você assiste: criar uma biblioteca,
          marcar episódios como assistidos e consultar seu progresso, histórico e próximos episódios. O Serviço
          é oferecido gratuitamente e pode mudar ou ser descontinuado a qualquer momento.
        </Text>
      </LegalSection>

      <LegalSection title="Sua conta">
        <Text>
          Você entra com sua conta Google. É responsável por manter o acesso a essa conta seguro e por toda
          atividade realizada na sua sessão.
        </Text>
      </LegalSection>

      <LegalSection title="Uso aceitável">
        <Text>
          Você concorda em não usar o Serviço indevidamente — incluindo tentar interrompê-lo, contornar suas
          medidas de segurança ou limites de requisição, acessar dados de outras pessoas ou enviar solicitações
          automatizadas que sobrecarreguem a infraestrutura.
        </Text>
      </LegalSection>

      <LegalSection title="Conteúdo de terceiros">
        <Text>
          Informações sobre séries, temporadas e episódios, incluindo imagens, títulos e datas de estreia, são
          fornecidas pelo The Movie Database (TMDB).
        </Text>
        <Text>
          <strong>
            Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
          </strong>
        </Text>
      </LegalSection>

      <LegalSection title="Propriedade intelectual">
        <Text>
          O nome, o logotipo e o código original do Serviço pertencem ao desenvolvedor. Marcas e conteúdos de
          terceiros, incluindo metadados do TMDB e logotipos de provedores de streaming, pertencem aos respectivos titulares.
        </Text>
      </LegalSection>

      <LegalSection title="Isenção de garantias">
        <Text>
          O Serviço é oferecido &quot;no estado em que se encontra&quot; e &quot;conforme disponível&quot;,
          sem garantias de qualquer tipo, expressas ou implícitas. Os metadados podem estar incompletos ou
          incorretos, e a disponibilidade não é garantida.
        </Text>
      </LegalSection>

      <LegalSection title="Limitação de responsabilidade">
        <Text>
          Na máxima extensão permitida por lei, o desenvolvedor não se responsabiliza por danos indiretos,
          incidentais ou consequenciais decorrentes do uso ou da impossibilidade de uso do Serviço.
        </Text>
      </LegalSection>

      <LegalSection title="Alterações e encerramento">
        <Text>
          Podemos atualizar estes termos; continuar usando o Serviço após uma alteração significa que você
          aceita os termos atualizados. Podemos suspender ou encerrar o acesso ao Serviço a qualquer momento.
        </Text>
      </LegalSection>

      <LegalSection title="Legislação aplicável">
        <Text>
          Estes termos são regidos pelas leis aplicáveis no local de residência do desenvolvedor,
          independentemente das regras sobre conflito de leis.
        </Text>
      </LegalSection>

      <LegalSection title="Contato">
        <Text>
          Tem dúvidas sobre estes termos? Fale com o desenvolvedor pelo{" "}
          <a href="https://github.com/maxsonferovante" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>{" "}
          or{" "}
          <a href="https://www.linkedin.com/in/maxson-almeida/" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          .
        </Text>
      </LegalSection>
    </LegalLayout>
  )
}
