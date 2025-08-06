import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Button,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import TcpSocket from "react-native-tcp-socket";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../App";
import Socket from "react-native-tcp-socket/lib/types/Socket";
import { v4 as uuidv4 } from "uuid";
import { TipoMensagem } from "../actions/TipoMensagem";

type Props = {
  navigation: StackNavigationProp<RootStackParamList, "Client">;
};

export default function ClientScreen({ navigation }: Props) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [serverIp, setServerIp] = useState<string>("");
  const [nickname, setNickname] = useState("");
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
	return () => {
	  socket?.destroy();
	};
  }, [socket]);

  const handleConnect = () => {
	if (!serverIp) {
	  Alert.alert("Erro", "Digite o IP do servidor!");
	  return;
	}

	const client = TcpSocket.createConnection(
	  { port: 12345, host: serverIp },
	  () => {

		const payload = {
		  tipoMensagem: TipoMensagem.NOVO_JOGADOR,
		  nome: nickname,
		  id: nickname,
		};
		client.write(JSON.stringify(payload));

		setIsConnected(true);
		Alert.alert("Sucesso", "Conectado ao servidor!");
	  }
	);

	client.on("data", (data) => {
		const json = JSON.parse(data.toString());
		if (json) 
			navigation.navigate("Game", {
				socket: client,
				jogadorId: nickname
			});
	});

	client.on("error", (error) => {
	  console.error("Erro na conexão:", error);
	  Alert.alert("Erro", "Não foi possível conectar ao servidor.");
	});

	client.on("close", () => {
		client.write(JSON.stringify({
		  tipoMensagem: TipoMensagem.JOGADOR_DESCONECTADO,
		  id: nickname,
		}));
	  	setIsConnected(false);
	});

	setSocket(client);
  };

  const handleDisconnect = () => {
	socket?.destroy();
	setSocket(null);
	setIsConnected(false);
  };

  return (
	<ScrollView contentContainerStyle={styles.container}>
	  <Text style={styles.title}>Conectar ao Servidor</Text>

	  {!isConnected ? (
		<>
		  <Text style={styles.label}>IP do Servidor:</Text>
		  <TextInput
			style={styles.input}
			placeholder="Exemplo: 192.168.1.100"
			value={serverIp}
			onChangeText={setServerIp}
			keyboardType="numeric"
		  />

		  <TextInput
			placeholder="Seu Apelido"
			value={nickname}
			onChangeText={setNickname}
			style={styles.input}
		  />

		  <Button title="Conectar" onPress={handleConnect} />
		</>
	  ) : (
		<>
		  <Text style={styles.connected}>✅ Conectado ao servidor</Text>
		  <Button title="Desconectar" color="red" onPress={handleDisconnect} />

		  <Text style={styles.subtitle}>Mensagens Recebidas:</Text>
		  {messages.length === 0 ? (
			<Text>Nenhuma mensagem recebida ainda.</Text>
		  ) : (
			messages.map((msg, index) => (
			  <Text key={index} style={styles.message}>
				{msg}
			  </Text>
			))
		  )}
		</>
	  )}

	  <View style={styles.backButton}>
		<Button title="Voltar" onPress={() => navigation.navigate("Home")} />
	  </View>
	</ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center" },
  title: { fontSize: 24, marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 10 },
  input: {
	borderWidth: 1,
	borderColor: "#ccc",
	borderRadius: 8,
	padding: 10,
	width: "80%",
	marginBottom: 20,
  },
  connected: { fontSize: 18, color: "green", marginVertical: 10 },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 10 },
  message: { marginBottom: 5 },
  backButton: { marginTop: 30, width: "80%" },
});
