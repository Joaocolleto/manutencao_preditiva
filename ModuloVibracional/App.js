import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Modal,
  Switch,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';

// Dados Iniciais dos Ativos com esquemas técnicos visuais diferentes
const dadosIniciais = [
  { id: '1', nome: 'Motor de Indução A1', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600' },
  { id: '2', nome: 'Prensa Hidráulica P10', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=600' },
  { id: '3', nome: 'Compressor de Ar C3', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=600' },
  { id: '4', nome: 'Bomba de Refrigeração B5', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=600' },
  { id: '5', nome: 'Exaustor Industrial E2', status: 'Aguardando', img: 'https://images.unsplash.com/photo-1581092918056-0c4c3dad3785?q=80&w=600' },
];

export default function App() {
  // Estados da Aplicação
  const [ativos, setAtivos] = useState(dadosIniciais);
  const [ativoSelecionado, setAtivoSelecionado] = useState(null);
  const [frequencia, setFrequencia] = useState(0);
  const [inversorAtivo, setInversorAtivo] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);

  // Abrir ambiente de teste para o ativo clicado
  const abrirTeste = (ativo) => {
    setAtivoSelecionado(ativo);
    setFrequencia(0);
    setInversorAtivo(false);
  };

  // Função de Sincronização com o SGSET (Lógica de Imutabilidade)
  const enviarLaudoAoSGSET = () => {
    setSincronizando(true);

    // Simula o upload de dados de 2 segundos
    setTimeout(() => {
      // Gerar data atual formatada DD/MM/AAAA
      const hoje = new Date();
      const dataFormatada = `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}/${hoje.getFullYear()}`;

      // ATUALIZAÇÃO IMUTÁVEL: Mapeia o array criando um novo com o item alterado
      const listaAtualizada = ativos.map((item) => {
        if (item.id === ativoSelecionado.id) {
          return { ...item, status: `Verificada em ${dataFormatada}` };
        }
        return item; // Retorna os outros itens sem alteração
      });

      setAtivos(listaAtualizada); // Aplica o novo array no estado
      setSincronizando(false);
      setAtivoSelecionado(null); // Fecha o Modal
    }, 2000);
  };

  // Renderizador dos itens da FlatList
  const renderAtivo = ({ item }) => {
    const isVerificado = item.status.includes('Verificada');
    return (
      <TouchableOpacity 
        style={[styles.itemCard, isVerificado ? styles.itemVerificado : styles.itemAguardando]} 
        onPress={() => abrirTeste(item)}
      >
        <View>
          <Text style={styles.itemNome}>{item.nome}</Text>
          <Text style={[styles.itemStatus, isVerificado ? { color: '#4ade80' } : { color: '#f59e0b' }]}>
            {item.status}
          </Text>
        </View>
        <Text style={styles.setaIndicativa}>➔</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.container}>
        
        {/* Cabeçalho do App Principal */}
        <View style={styles.headerPrincipal}>
          <Text style={styles.tituloPrincipal}>MANUTENÇÃO PREDITIVA</Text>
          <Text style={styles.subtituloPrincipal}>Módulo de Testes Vibracionais</Text>
        </View>

        {/* Lista de Ativos de Campo */}
        <FlatList
          data={ativos}
          keyExtractor={(item) => item.id}
          renderItem={renderAtivo}
          contentContainerStyle={styles.listaContainer}
        />

        {/* Ambiente de Teste Isolado (Modal) */}
        <Modal
          animationType="slide"
          visible={ativoSelecionado !== null}
          onRequestClose={() => {
            if (!sincronizando) {
              setAtivoSelecionado(null);
            }
          }}
        >
          {ativoSelecionado && (
            <ImageBackground
              source={{ uri: ativoSelecionado.img }}
              style={styles.modalBackground}
              resizeMode="cover"
            >
              <SafeAreaView style={styles.modalOverlay}>
                
                {/* Header do Ambiente de Teste */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>AMBIENTE DE TESTE</Text>
                  <Text style={styles.modalSubtitle}>{ativoSelecionado.nome}</Text>
                </View>

                {/* Painel de Instrumentação */}
                <View style={styles.instrumentacaoCard}>
                  
                  {/* Switch do Inversor */}
                  <View style={styles.row}>
                    <Text style={styles.label}>Inversor de Frequência:</Text>
                    <Switch
                      trackColor={{ false: '#475569', true: '#2563eb' }}
                      thumbColor={inversorAtivo ? '#fff' : '#cbd5e1'}
                      onValueChange={setInversorAtivo}
                      value={inversorAtivo}
                      disabled={sincronizando}
                    />
                  </View>

                  <View style={styles.divider} />

                  {/* Slider de Frequência */}
                  <View style={styles.controlSection}>
                    <Text style={styles.label}>Frequência Injetada:</Text>
                    <Text style={[styles.frequenciaTexto, inversorAtivo ? { color: '#3b82f6' } : { color: '#64748b' }]}>
                      {inversorAtivo ? `${frequencia} Hz` : '0 Hz (Inversor Off)'}
                    </Text>
                    
                    <Slider
                      style={styles.slider}
                      minimumValue={0}
                      maximumValue={500}
                      step={5}
                      value={frequencia}
                      onValueChange={setFrequencia}
                      disabled={!inversorAtivo || sincronizando}
                      minimumTrackTintColor="#2563eb"
                      maximumTrackTintColor="#475569"
                      thumbTintColor={inversorAtivo ? '#2563eb' : '#64748b'}
                    />
                  </View>

                  <View style={styles.divider} />

                  {/* Botões de Ação */}
                  <TouchableOpacity 
                    style={[styles.btnEnviar, (!inversorAtivo || frequencia === 0) && styles.btnDesativado]}
                    onPress={enviarLaudoAoSGSET}
                    disabled={!inversorAtivo || frequencia === 0 || sincronizando}
                  >
                    <Text style={styles.btnTexto}>SINCRONIZAR LAUDO (SGSET)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.btnCancelar}
                    onPress={() => setAtivoSelecionado(null)}
                    disabled={sincronizando}
                  >
                    <Text style={styles.btnCancelarTexto}>Voltar para Lista</Text>
                  </TouchableOpacity>

                </View>

                {/* Overlay de Sincronização Ativa */}
                {sincronizando && (
                  <View style={styles.sincronizandoOverlay}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={styles.sincronizandoTexto}>Sincronizando Diagnóstico com Banco SGSET...</Text>
                  </View>
                )}

              </SafeAreaView>
            </ImageBackground>
          )}
        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// --- Estilização (CSS-in-JS) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  headerPrincipal: {
    padding: 20,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderColor: '#334155',
  },
  tituloPrincipal: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  subtituloPrincipal: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 4,
  },
  listaContainer: {
    padding: 16,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  itemAguardando: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
  },
  itemVerificado: {
    backgroundColor: 'rgba(22, 101, 52, 0.2)',
    borderColor: '#16a34a',
  },
  itemNome: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemStatus: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
  },
  setaIndicativa: {
    color: '#64748b',
    fontSize: 18,
  },
  // Estilos do Modal Técnico
  modalBackground: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    padding: 20,
    justifyContent: 'space-between',
  },
  modalHeader: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalTitle: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  modalSubtitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  instrumentacaoCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#475569',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: '#f1f5f9',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 16,
  },
  controlSection: {
    alignItems: 'center',
  },
  frequenciaTexto: {
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 12,
    fontFamily: 'Platform' ? 'monospace' : 'Courier',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  btnEnviar: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnDesativado: {
    backgroundColor: '#475569',
    opacity: 0.5,
  },
  btnTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  btnCancelar: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  btnCancelarTexto: {
    color: '#94a3b8',
    fontSize: 14,
  },
  // Loading da Sincronização (SGSET)
  sincronizandoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  sincronizandoTexto: {
    color: '#fff',
    marginTop: 16,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});