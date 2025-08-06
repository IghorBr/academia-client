import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Text, TextInput, Button, Card } from "react-native-paper";
import Socket from "react-native-tcp-socket/lib/types/Socket";
import { TipoMensagem } from "../actions/TipoMensagem";
import { FlatList } from "react-native-gesture-handler";

type Props = {
  route: any;
  navigation: any;
};

type RespostaJogador = {
  jogador: string;
  significado: string;
};

export default function GameScreen({ route, navigation }: Props) {
  const { socket, jogadorId } = route.params as {
    socket: Socket;
    jogadorId: string;
  };

  const [palavra, setPalavra] = useState<string | null>(null);
  const [significado, setSignificado] = useState("");
  const [isMediador, setIsMediador] = useState(false);
  const [rodada, setRodada] = useState(0);
  const [respostasOutrosJogadores, setRespostasOutrosJogadores] = useState<
    RespostaJogador[]
  >([]);
  const [significadoOriginal, setSignificadoOriginal] = useState<string | null>(null);

  const iniciarNovaRodada = () => {
    const mensagem = {
      tipoMensagem: TipoMensagem.NOVA_RODADA,
      jogadorId,
    };

    try {
      socket.write(JSON.stringify(mensagem));
      setPalavra(null);
      setRespostasOutrosJogadores([]);
      setSignificadoOriginal(null);
    } catch (error) {
      Alert.alert("Erro", "Falha ao iniciar a nova rodada. Tente novamente.");
      console.error("Erro ao iniciar nova rodada:", error);
    }
  };

   useEffect(() => {
    const listener = (data: any) => {
      try {
        const json = JSON.parse(data.toString());
        console.log("Mensagem recebida:", json);

        if (json.tipoMensagem === TipoMensagem.NOVO_MEDIADOR) {
          const mediadorId = json.idMediador;
          setIsMediador(mediadorId == jogadorId);

          if (mediadorId == jogadorId) {
            Alert.alert("Novo Mediador", "Você é o novo mediador desta rodada.");
          } else {
            Alert.alert(
              "Novo Mediador",
              `O novo mediador é: ${json.idMediador}. Aguardando nova palavra...`
            );
          }
          setPalavra(null);
          setRespostasOutrosJogadores([]);
          setSignificadoOriginal(null);
        }

        if (json.tipoMensagem === TipoMensagem.NOVA_RODADA) {
          setRodada(json.rodada);
          setPalavra(json.palavra);
          if (jogadorId == json.mediadorId) {
            setSignificadoOriginal(json.significado);
            setRespostasOutrosJogadores([]);
          }
        }

        if (json.tipoMensagem === TipoMensagem.RECEBER_PALAVRA) {
          setRespostasOutrosJogadores((prev) => [...prev, { jogador: json.jogador, significado: json.resposta }]);
        }

      } catch (error) {
        console.error("Erro ao processar dados recebidos:", error);
      }
    };

    socket.on("data", listener);

    return () => {
      socket.off("data", listener);
    };
  }, [socket, jogadorId]);

  const enviarSignificado = () => {
    if (!significado.trim()) {
      Alert.alert("Aviso", "Digite um significado antes de enviar!");
      return;
    }

    const mensagem = {
      tipoMensagem: TipoMensagem.ENVIAR_RESPOSTA,
      jogadorId,
      significado: significado.trim(),
    };

    try {
      socket.write(JSON.stringify(mensagem));
      Alert.alert("Enviado!", "Sua sugestão foi enviada com sucesso!");
      setSignificado("");
    } catch (error) {
      Alert.alert("Erro", "Falha ao enviar. Verifique a conexão.");
      console.error("Erro ao enviar significado:", error);
    }
  };

  const finalizarRodada = () => {
    socket.write(JSON.stringify({
      tipoMensagem: TipoMensagem.FINALIZAR_RODADA
    }))
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>🎯 Rodada: {rodada} </Text>

      {isMediador && (
        <View>
          <Button
            mode="contained"
            style={styles.button}
            onPress={iniciarNovaRodada}
          >
            Iniciar Nova Rodada
          </Button>

          <Button
            mode="contained"
            style={styles.button}
            onPress={finalizarRodada}
          >
            Finaliza Rodada
          </Button>
        </View>
      )}

      <Card style={styles.card}>
        <Card.Title title="Palavra da Rodada" />
        <Card.Content>
          <Text style={styles.palavra}>
            {palavra ?? "Aguardando palavra..."}
          </Text>
        </Card.Content>
      </Card>

      {!isMediador && (
        <View>
          <Text style={styles.label}>Seu Significado:</Text>
          <TextInput
            mode="outlined"
            placeholder="Digite aqui o significado que você acha"
            value={significado}
            onChangeText={setSignificado}
            multiline
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={enviarSignificado}
            disabled={!palavra}
            style={styles.button}
          >
            Enviar Resposta
          </Button>
        </View>
      )}

      {isMediador  && (
        <View style={styles.listaContainer}>
          <Text style={styles.subtitulo}>Respostas Recebidas:</Text>
          <FlatList
            data={respostasOutrosJogadores}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <Card style={styles.respostaCard}>
                <Card.Content>
                  <Text style={styles.respostaJogador}>{item.jogador}</Text>
                  <Text>{item.significado}</Text>
                </Card.Content>
              </Card>
            )}
          />
          {(
            <Card style={styles.cardOriginal}>
              <Card.Title title="✅ Significado Oficial" />
              <Card.Content>
                <Text>{significadoOriginal}</Text>
              </Card.Content>
            </Card>
          )}
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fafafa",
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  card: {
    marginVertical: 10,
  },
  palavra: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 8,
  },
  label: {
    marginTop: 16,
    fontSize: 16,
  },
  input: {
    marginVertical: 8,
  },
  button: {
    marginTop: 12,
  },
  listaContainer: {
    marginTop: 20,
  },
  subtitulo: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  respostaCard: {
    marginVertical: 6,
    padding: 8,
  },
  respostaJogador: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  cardOriginal: {
    marginTop: 20,
    padding: 8,
    backgroundColor: "#e0ffe0",
  },
});
