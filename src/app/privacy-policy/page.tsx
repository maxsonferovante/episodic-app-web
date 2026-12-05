import type { Metadata } from "next"
import { Text } from "@chakra-ui/react"
import { LegalLayout, LegalSection } from "@/components/legal-layout"

export const metadata: Metadata = {
  title: "Política de privacidade — Episodic",
  description: "Como o Episodic coleta, usa e protege seus dados.",
}

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Política de privacidade" updatedAt="14 de setembro de 2026">
      <LegalSection title="Visão geral">
        <Text>
          O Episodic é um app pessoal para acompanhar séries. Esta política explica quais
          informações o app processa quando você entra e o utiliza, por que as processamos
          e quais escolhas você tem. Mantemos apenas os dados necessários para operar o serviço.
        </Text>
      </LegalSection>

      <LegalSection title="Informações que coletamos">
        <Text>
          <strong>Dados da conta Google.</strong> Ao entrar com o Google, recebemos seu perfil básico
          pelo Google OAuth: nome, endereço de e-mail e foto de perfil. Usamos esses dados para
          identificar você e mostrar seu nome junto aos episódios marcados como assistidos.
        </Text>
        <Text>
          <strong>Dados de uso.</strong> Armazenamos as séries adicionadas à sua biblioteca, os episódios
          marcados como assistidos ou não assistidos e os horários dessas ações para mostrar seu progresso e histórico.
        </Text>
        <Text>
          <strong>Dados técnicos.</strong> Os tokens da sessão e o perfil básico ficam no armazenamento local
          do navegador. Não usamos cookies de publicidade nem rastreadores de terceiros.
        </Text>
      </LegalSection>

      <LegalSection title="Como usamos suas informações">
        <Text>
          Usamos seus dados apenas para oferecer o serviço: autenticar você, manter sua biblioteca e seu
          progresso e montar o painel, o histórico e os próximos episódios. Não vendemos seus dados nem os
          usamos para publicidade ou criação de perfis.
        </Text>
      </LegalSection>

      <LegalSection title="Serviços de terceiros">
        <Text>
          <strong>Google.</strong> A autenticação é feita pelo Google Identity Services. O Google processa
          suas credenciais conforme a própria política de privacidade; recebemos apenas o perfil básico descrito acima.
        </Text>
        <Text>
          <strong>TMDB.</strong> Os metadados de séries, temporadas e episódios (nomes, imagens e datas de estreia)
          vêm do The Movie Database (TMDB).
        </Text>
        <Text>
          Nosso backend é executado na Amazon Web Services; seus dados são armazenados em um banco de dados
          gerenciado na região configurada para o app.
        </Text>
      </LegalSection>

      <LegalSection title="Retenção de dados">
        <Text>
          Mantemos sua biblioteca e seu progresso enquanto sua conta existir. Os dados de catálogo em cache
          são mantidos por tempo limitado para reduzir chamadas ao provedor de metadados. Quando você exclui
          dados pelo app, eles são removidos dos nossos sistemas.
        </Text>
      </LegalSection>

      <LegalSection title="Suas escolhas e direitos">
        <Text>
          Você pode remover séries da biblioteca e desmarcar episódios a qualquer momento no app. Para excluir
          sua conta e os dados associados, revogue o acesso do Episodic nas permissões da sua{" "}
          <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">
            conta Google
          </a>{" "}
          e entre em contato para que possamos remover os registros restantes.
        </Text>
      </LegalSection>

      <LegalSection title="Segurança">
        <Text>
          O acesso aos seus dados exige uma sessão autenticada. Aplicamos limites de requisições e acesso de
          menor privilégio no backend. Não expomos ao navegador segredos além dos necessários para autenticação.
        </Text>
      </LegalSection>

      <LegalSection title="Crianças">
        <Text>
          O Episodic não se destina a menores de 13 anos e não coletamos intencionalmente dados dessas pessoas.
        </Text>
      </LegalSection>

      <LegalSection title="Alterações nesta política">
        <Text>
          Podemos atualizar esta política periodicamente. Alterações relevantes serão indicadas pela data de
          atualização exibida acima.
        </Text>
      </LegalSection>

      <LegalSection title="Contato">
        <Text>
          Tem dúvidas sobre esta política? Fale com o desenvolvedor pelo{" "}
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
