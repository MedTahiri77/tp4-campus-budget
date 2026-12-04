import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  const total = depenses.reduce((sum, d) => sum + d.montant, 0);
  const valide = depenses.filter(d => d.validee).reduce((sum, d) => sum + d.montant, 0);
  const attente = depenses.filter(d => !d.validee).reduce((sum, d) => sum + d.montant, 0);
  const reste = 200 - total;

  function ajouterOuModifier() {
    if (libelle.trim() === '') {
      setMessage("Le libellé ne peut pas être vide.");
      return;
    }

    const montantNum = parseFloat(montant.replace(',', '.'));

    if (isNaN(montantNum) || montantNum <= 0) {
      setMessage("Le montant doit être un nombre positif.");
      return;
    }

    if (Math.round(montantNum * 100) !== montantNum * 100) {
      setMessage("Maximum 2 chiffres après la virgule.");
      return;
    }

    if (editId !== null) {
      setDepenses(depenses.map(d => 
        d.id === editId ? { ...d, libelle: libelle.trim(), montant: montantNum, categorie: categorie } : d
      ));
      setEditId(null);
      setMessage('Dépense modifiée.');
    } else {
      const nouvelleDepense: Depense = {
        id: Date.now(),
        libelle: libelle.trim(),
        montant: montantNum,
        categorie: categorie,
        validee: false,
      };
      setDepenses([...depenses, nouvelleDepense]);
      setMessage('Dépense ajoutée.');
    }

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
  }

  function preparerModif(depense: Depense) {
    setEditId(depense.id);
    setLibelle(depense.libelle);
    setMontant(depense.montant.toString());
    setCategorie(depense.categorie);
    setMessage('');
  }

  function annulerModif() {
    setEditId(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setMessage('');
  }

  function changerStatut(id: number) {
    setDepenses(depenses.map(d => 
      d.id === id ? { ...d, validee: !d.validee } : d
    ));
  }

  function supprimer(id: number) {
    setDepenses(depenses.filter(d => d.id !== id));
    if (editId === id) {
      annulerModif();
    }
  }

  const depensesAffichees = filtre === 'Toutes' ? depenses : depenses.filter(d => !d.validee);

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      <View style={styles.stats}>
        <Text style={styles.texteStats}>Total : {total} MAD</Text>
        {reste < 0 ? (
          <Text style={styles.erreur}>Budget dépassé de {Math.abs(reste)} MAD</Text>
        ) : (
          <Text style={styles.texteStats}>Budget restant : {reste} MAD</Text>
        )}
        <Text style={styles.textePetit}>Validé : {valide} MAD | En attente : {attente} MAD</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Libellé"
          value={libelle}
          onChangeText={setLibelle}
        />
        <TextInput
          style={styles.input}
          placeholder="Montant"
          keyboardType="numeric"
          value={montant}
          onChangeText={setMontant}
        />
        
        <View style={styles.categories}>
          {['Cours', 'Transport', 'Vie'].map(cat => (
            <Pressable
              key={cat}
              style={[styles.btnCat, categorie === cat && styles.btnCatActive]}
              onPress={() => setCategorie(cat as Categorie)}
            >
              <Text style={categorie === cat ? styles.txtBlanc : styles.txtNoir}>{cat}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.btnAjouter} onPress={ajouterOuModifier}>
          <Text style={styles.txtBlanc}>{editId !== null ? 'Enregistrer' : 'Ajouter'}</Text>
        </Pressable>
        
        {editId !== null && (
          <Pressable onPress={annulerModif} style={styles.btnAnnuler}>
            <Text style={styles.txtAnnuler}>Annuler</Text>
          </Pressable>
        )}
        
        {message !== '' && <Text style={styles.message}>{message}</Text>}
      </View>

      <View style={styles.filtres}>
        <Pressable onPress={() => setFiltre('Toutes')} style={[styles.btnFiltre, filtre === 'Toutes' && styles.btnFiltreActive]}>
          <Text style={filtre === 'Toutes' ? styles.txtBlanc : styles.txtNoir}>Toutes</Text>
        </Pressable>
        <Pressable onPress={() => setFiltre('En attente')} style={[styles.btnFiltre, filtre === 'En attente' && styles.btnFiltreActive]}>
          <Text style={filtre === 'En attente' ? styles.txtBlanc : styles.txtNoir}>En attente</Text>
        </Pressable>
      </View>

      <FlatList
        data={depensesAffichees}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={<Text style={styles.vide}>Aucune dépense pour le moment.</Text>}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.carteTitre}>{item.libelle} : {item.montant} MAD</Text>
            <Text style={styles.carteSousTitre}>{item.categorie} | {item.validee ? 'Validée' : 'En attente'}</Text>
            <View style={styles.actions}>
              <Pressable onPress={() => changerStatut(item.id)}>
                <Text style={styles.actionTxt}>{item.validee ? 'Remettre' : 'Valider'}</Text>
              </Pressable>
              <Pressable onPress={() => preparerModif(item)}>
                <Text style={styles.actionTxt}>Modifier</Text>
              </Pressable>
              <Pressable onPress={() => supprimer(item.id)}>
                <Text style={styles.actionTxt}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 40, backgroundColor: '#f5f5f5' },
  titre: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#003366' },
  sousTitre: { textAlign: 'center', marginBottom: 15, color: '#666' },
  stats: { backgroundColor: '#e6f0ff', padding: 10, borderRadius: 10, marginBottom: 15 },
  texteStats: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', color: '#003366' },
  textePetit: { textAlign: 'center', marginTop: 5, color: '#555', fontSize: 13 },
  erreur: { color: 'red', fontWeight: 'bold', textAlign: 'center' },
  form: { marginBottom: 15 },
  input: { backgroundColor: 'white', padding: 10, borderRadius: 5, marginBottom: 8, borderWidth: 1, borderColor: '#ccc' },
  categories: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  btnCat: { flex: 1, padding: 8, alignItems: 'center', backgroundColor: '#ddd', marginHorizontal: 2, borderRadius: 5 },
  btnCatActive: { backgroundColor: '#003366' },
  btnAjouter: { backgroundColor: '#003366', padding: 12, borderRadius: 5, alignItems: 'center' },
  btnAnnuler: { marginTop: 10, alignItems: 'center' },
  txtAnnuler: { color: 'red', fontWeight: 'bold' },
  txtBlanc: { color: 'white', fontWeight: 'bold' },
  txtNoir: { color: '#333' },
  message: { color: 'orange', textAlign: 'center', marginTop: 5 },
  filtres: { flexDirection: 'row', justifyContent: 'center', marginBottom: 10, gap: 10 },
  btnFiltre: { padding: 8, borderRadius: 5, backgroundColor: '#ddd', flex: 1, alignItems: 'center' },
  btnFiltreActive: { backgroundColor: '#003366' },
  carte: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  carteTitre: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  carteSousTitre: { color: '#666', marginTop: 5, fontSize: 13 },
  actions: { flexDirection: 'row', marginTop: 10, gap: 15 },
  actionTxt: { color: '#003366', fontWeight: 'bold' },
  vide: { textAlign: 'center', color: '#666', marginTop: 20, fontStyle: 'italic' },
});
